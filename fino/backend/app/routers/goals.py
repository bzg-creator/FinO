from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from app.database import get_db
from app.models.models import User, Transaction, Goal
from app.models.schemas import GoalCreate, GoalOut, SpendingInsight, CategoryInsight
from app.auth import get_current_user
from collections import defaultdict
import calendar
from datetime import datetime

router = APIRouter(prefix="/goals", tags=["goals"])


@router.get("/", response_model=List[GoalOut])
def get_goals(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Goal).filter(Goal.user_id == current_user.id).all()


@router.post("/", response_model=GoalOut)
def create_goal(goal: GoalCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.category == goal.category).first()
    if existing:
        existing.monthly_limit = goal.monthly_limit
        db.commit()
        db.refresh(existing)
        return existing
    new_goal = Goal(user_id=current_user.id, category=goal.category, monthly_limit=goal.monthly_limit)
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    return new_goal


@router.delete("/{goal_id}")
def delete_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()
    return {"ok": True}


@router.get("/current-month")
def current_month_spending(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Returns spending per category for the latest month that has data."""
    txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == "Expense"
    ).all()

    if not txs:
        return {}

    # use latest month in data (not necessarily current calendar month)
    latest_month = max(t.date.strftime("%Y-%m") for t in txs)
    cat_totals: dict[str, float] = defaultdict(float)
    for t in txs:
        if t.date.strftime("%Y-%m") == latest_month:
            cat_totals[t.category] += t.amount

    return {"month": latest_month, "spending": dict(cat_totals)}


@router.get("/insights", response_model=SpendingInsight)
def get_insights(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    if not txs:
        return SpendingInsight(
            top_category="—", top_amount=0, savings_rate=0,
            monthly_avg_expense=0, monthly_avg_income=0, insights=[], tips=[]
        )

    expenses = [t for t in txs if t.type == "Expense"]
    incomes  = [t for t in txs if t.type == "Income"]

    total_expense = sum(t.amount for t in expenses)
    total_income  = sum(t.amount for t in incomes)

    # group by month
    months_exp: dict[str, float] = defaultdict(float)
    months_inc: dict[str, float] = defaultdict(float)
    for t in expenses:
        months_exp[t.date.strftime("%Y-%m")] += t.amount
    for t in incomes:
        months_inc[t.date.strftime("%Y-%m")] += t.amount

    n_months = max(len(months_exp), 1)
    monthly_avg_expense = total_expense / n_months
    monthly_avg_income  = total_income / max(len(months_inc), 1)
    savings_rate = ((total_income - total_expense) / total_income * 100) if total_income > 0 else 0

    # per-category stats
    cat_totals: dict[str, float] = defaultdict(float)
    cat_by_month: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    for t in expenses:
        cat_totals[t.category] += t.amount
        cat_by_month[t.category][t.date.strftime("%Y-%m")] += t.amount

    sorted_months = sorted(months_exp.keys())
    insights: list[CategoryInsight] = []
    for cat, total in sorted(cat_totals.items(), key=lambda x: -x[1]):
        monthly_vals = [cat_by_month[cat].get(m, 0) for m in sorted_months]
        avg = total / n_months
        pct = (total / total_expense * 100) if total_expense > 0 else 0

        if len(monthly_vals) >= 2:
            last_half = monthly_vals[len(monthly_vals)//2:]
            first_half = monthly_vals[:len(monthly_vals)//2]
            avg_last  = sum(last_half) / len(last_half) if last_half else 0
            avg_first = sum(first_half) / len(first_half) if first_half else 1
            if avg_first > 0:
                change = (avg_last - avg_first) / avg_first
                trend = "up" if change > 0.1 else ("down" if change < -0.1 else "stable")
            else:
                trend = "stable"
        else:
            trend = "stable"

        insights.append(CategoryInsight(
            category=cat, total=round(total, 2),
            avg_monthly=round(avg, 2), trend=trend,
            pct_of_expenses=round(pct, 1)
        ))

    top_cat = insights[0].category if insights else "—"
    top_amt = insights[0].total if insights else 0

    # generate tips
    tips: list[str] = []
    if insights:
        top = insights[0]
        tips.append(f"Your biggest expense is {top.category} — {top.pct_of_expenses}% of total spending (${top.avg_monthly:.0f}/month). Consider reviewing this category.")

    if savings_rate < 10 and total_income > 0:
        tips.append(f"Your savings rate is {savings_rate:.1f}%. Financial experts recommend saving at least 20% of income.")
    elif savings_rate >= 20:
        tips.append(f"Great job! Your savings rate is {savings_rate:.1f}%. You're on track with the 20% savings rule.")

    rising = [i for i in insights if i.trend == "up"]
    if rising:
        cats = ", ".join(i.category for i in rising[:2])
        tips.append(f"Spending on {cats} has been increasing recently. Setting a monthly limit could help.")

    if len(insights) >= 3 and insights[0].pct_of_expenses > 50:
        tips.append(f"{insights[0].category} takes more than half your budget. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.")

    if monthly_avg_expense > 0 and monthly_avg_income > 0:
        ratio = monthly_avg_expense / monthly_avg_income
        if ratio < 0.6:
            tips.append("You have a healthy expense-to-income ratio. Keep it up and consider investing the surplus.")

    if not tips:
        tips.append("Add more transactions over several months to get personalized savings recommendations.")

    return SpendingInsight(
        top_category=top_cat,
        top_amount=round(top_amt, 2),
        savings_rate=round(savings_rate, 1),
        monthly_avg_expense=round(monthly_avg_expense, 2),
        monthly_avg_income=round(monthly_avg_income, 2),
        insights=insights,
        tips=tips,
    )
