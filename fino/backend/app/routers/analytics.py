from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from app.database import get_db
from app.models.models import User, Transaction
from app.models.schemas import MonthlyTotal, CategoryTotal, ForecastPoint
from app.auth import get_current_user
import numpy as np
import joblib, os, torch

router = APIRouter(prefix="/analytics", tags=["analytics"])

ML_DIR = os.path.join(os.path.dirname(__file__),
                      "../../../../ml/models")

@router.get("/monthly", response_model=List[MonthlyTotal])
def monthly_totals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rows = (
        db.query(
            func.to_char(Transaction.date, "YYYY-MM").label("month"),
            func.sum(Transaction.amount).label("total")
        )
        .filter(Transaction.user_id == current_user.id,
                Transaction.type == "Expense")
        .group_by("month")
        .order_by("month")
        .all()
    )
    return [{"month": r.month, "total": float(r.total)} for r in rows]

@router.get("/by-category", response_model=List[CategoryTotal])
def by_category(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rows = (
        db.query(
            Transaction.category,
            func.sum(Transaction.amount).label("total")
        )
        .filter(Transaction.user_id == current_user.id,
                Transaction.type == "Expense")
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )
    return [{"category": r.category, "total": float(r.total)} for r in rows]

@router.get("/forecast", response_model=List[ForecastPoint])
def forecast(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # get monthly totals for this user
    rows = (
        db.query(
            func.to_char(Transaction.date, "YYYY-MM").label("month"),
            func.sum(Transaction.amount).label("total")
        )
        .filter(Transaction.user_id == current_user.id,
                Transaction.type == "Expense")
        .group_by("month")
        .order_by("month")
        .all()
    )

    if len(rows) < 6:
        return []

    values = np.array([float(r.total) for r in rows])
    months = [r.month for r in rows]

    try:
        from sklearn.preprocessing import MinMaxScaler
        scaler = MinMaxScaler()
        scaled = scaler.fit_transform(values.reshape(-1, 1)).flatten()

        LOOK_BACK = 6
        last_seq  = torch.tensor(scaled[-LOOK_BACK:], dtype=torch.float32).unsqueeze(0).unsqueeze(-1)

        class LSTMModel(torch.nn.Module):
            def __init__(self):
                super().__init__()
                self.lstm = torch.nn.LSTM(1, 64, 2, batch_first=True, dropout=0.2)
                self.fc   = torch.nn.Linear(64, 1)
            def forward(self, x):
                out, _ = self.lstm(x)
                return self.fc(out[:, -1, :])

        model = LSTMModel()
        model.load_state_dict(torch.load(
            os.path.join(ML_DIR, "lstm_best.pt"), map_location="cpu"))
        model.eval()

        predictions = []
        seq = last_seq.clone()
        for _ in range(3):
            with torch.no_grad():
                pred = model(seq).item()
            predictions.append(pred)
            new_val = torch.tensor([[[pred]]], dtype=torch.float32)
            seq = torch.cat([seq[:, 1:, :], new_val], dim=1)

        pred_values = scaler.inverse_transform(
            np.array(predictions).reshape(-1, 1)).flatten()

        # generate next 3 month labels
        from datetime import datetime
        from dateutil.relativedelta import relativedelta
        last_month = datetime.strptime(months[-1], "%Y-%m")
        result = []
        for i, val in enumerate(pred_values):
            m = (last_month + relativedelta(months=i+1)).strftime("%Y-%m")
            result.append({"month": m, "predicted": round(float(val), 2)})
        return result

    except Exception as e:
        return []
