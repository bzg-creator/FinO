from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class TransactionType(str, enum.Enum):
    expense = "Expense"
    income  = "Income"

class User(Base):
    __tablename__ = "users"

    id         = Column(Integer, primary_key=True, index=True)
    email      = Column(String, unique=True, index=True, nullable=False)
    username   = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    transactions = relationship("Transaction", back_populates="owner")

class Transaction(Base):
    __tablename__ = "transactions"

    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id"), nullable=False)
    date        = Column(DateTime(timezone=True), nullable=False)
    description = Column(String, default="")
    category    = Column(String, nullable=False)
    amount      = Column(Float, nullable=False)
    type        = Column(String, nullable=False)  # Expense / Income
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="transactions")

class Goal(Base):
    __tablename__ = "goals"

    id            = Column(Integer, primary_key=True, index=True)
    user_id       = Column(Integer, ForeignKey("users.id"), nullable=False)
    category      = Column(String, nullable=False)
    monthly_limit = Column(Float, nullable=False)
    created_at    = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="goals")

User.goals = relationship("Goal", back_populates="owner")
