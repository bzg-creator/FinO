from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models.models import User, Transaction
from app.models.schemas import TransactionCreate, TransactionOut
from app.auth import get_current_user

router = APIRouter(prefix="/transactions", tags=["transactions"])

VALID_CATEGORIES = [
    "Food & Drink", "Entertainment", "Health & Fitness",
    "Rent", "Shopping", "Travel", "Utilities",
    "Salary", "Investment", "Other"
]

@router.post("/", response_model=TransactionOut, status_code=201)
def create_transaction(
    tx: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if tx.category not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category: {tx.category}")
    if tx.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    obj = Transaction(**tx.model_dump(), user_id=current_user.id)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("/", response_model=List[TransactionOut])
def get_transactions(
    skip: int = 0,
    limit: int = Query(default=50, le=500),
    category: Optional[str] = None,
    type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    if category:
        q = q.filter(Transaction.category == category)
    if type:
        q = q.filter(Transaction.type == type)
    return q.order_by(Transaction.date.desc()).offset(skip).limit(limit).all()

@router.delete("/{tx_id}", status_code=204)
def delete_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(Transaction).filter(
        Transaction.id == tx_id,
        Transaction.user_id == current_user.id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
