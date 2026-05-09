from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# ── Auth ───────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# ── Transactions ───────────────────────────────────────────────────────────
class TransactionCreate(BaseModel):
    date: datetime
    description: Optional[str] = ""
    category: str
    amount: float
    type: str  # "Expense" | "Income"

class TransactionOut(BaseModel):
    id: int
    date: datetime
    description: str
    category: str
    amount: float
    type: str
    created_at: datetime
    class Config:
        from_attributes = True

# ── Analytics ─────────────────────────────────────────────────────────────
class MonthlyTotal(BaseModel):
    month: str
    total: float

class CategoryTotal(BaseModel):
    category: str
    total: float

class ForecastPoint(BaseModel):
    month: str
    predicted: float

# ── Goals ─────────────────────────────────────────────────────────────────
class GoalCreate(BaseModel):
    category: str
    monthly_limit: float

class GoalOut(BaseModel):
    id: int
    category: str
    monthly_limit: float
    class Config:
        from_attributes = True

# ── Insights ──────────────────────────────────────────────────────────────
class CategoryInsight(BaseModel):
    category: str
    total: float
    avg_monthly: float
    trend: str        # "up" | "down" | "stable"
    pct_of_expenses: float

class SpendingInsight(BaseModel):
    top_category: str
    top_amount: float
    savings_rate: float
    monthly_avg_expense: float
    monthly_avg_income: float
    insights: list[CategoryInsight]
    tips: list[str]
