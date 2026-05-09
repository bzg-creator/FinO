from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import Optional
from collections import defaultdict
from app.database import get_db
from app.models.models import User, Transaction
from app.auth import get_current_user
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/ai", tags=["ai"])


class ChatRequest(BaseModel):
    question: Optional[str] = None  # None = auto full analysis


def build_financial_context(user: User, db: Session) -> str:
    txs = db.query(Transaction).filter(Transaction.user_id == user.id).all()
    if not txs:
        return "The user has no transactions yet."

    expenses = [t for t in txs if t.type == "Expense"]
    incomes  = [t for t in txs if t.type == "Income"]

    total_exp = sum(t.amount for t in expenses)
    total_inc = sum(t.amount for t in incomes)

    cat_totals: dict[str, float] = defaultdict(float)
    for t in expenses:
        cat_totals[t.category] += t.amount

    months_exp: dict[str, float] = defaultdict(float)
    for t in expenses:
        months_exp[t.date.strftime("%Y-%m")] += t.amount

    n_months = max(len(months_exp), 1)
    savings_rate = ((total_inc - total_exp) / total_inc * 100) if total_inc > 0 else 0

    sorted_cats = sorted(cat_totals.items(), key=lambda x: -x[1])
    cat_lines = "\n".join(
        f"  - {cat}: ${amt:.2f} ({amt/total_exp*100:.1f}% of expenses)"
        for cat, amt in sorted_cats
    )

    monthly_lines = "\n".join(
        f"  - {m}: ${v:.2f}" for m, v in sorted(months_exp.items())
    )

    return f"""
User: {user.username}
Total Income: ${total_inc:.2f}
Total Expenses: ${total_exp:.2f}
Net Savings: ${total_inc - total_exp:.2f}
Savings Rate: {savings_rate:.1f}%
Months tracked: {n_months}
Average monthly expense: ${total_exp/n_months:.2f}
Average monthly income: ${total_inc/max(len({t.date.strftime('%Y-%m') for t in incomes}),1):.2f}

Spending by category:
{cat_lines}

Monthly expense breakdown:
{monthly_lines}
""".strip()


@router.post("/chat")
def ai_chat(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key or api_key == "your_groq_api_key_here":
        raise HTTPException(status_code=503, detail="GROQ_API_KEY not configured")

    context = build_financial_context(current_user, db)

    if req.question:
        user_message = f"""Here is the financial data for the user:

{context}

User question: {req.question}

Please answer the question based on their actual financial data. Be specific, use the numbers from their data, and give actionable advice."""
    else:
        user_message = f"""Here is the financial data for the user:

{context}

Please provide a comprehensive financial analysis. Include:
1. Overall financial health assessment (2-3 sentences)
2. Top 2-3 spending concerns with specific numbers
3. 3 concrete, actionable savings tips tailored to their actual spending
4. One positive observation about their finances

Be conversational, friendly, and specific — use their actual dollar amounts. Keep it concise (under 300 words)."""

    client = Groq(api_key=api_key)

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are FinO's AI financial advisor — a smart, friendly assistant "
                        "that analyzes personal finance data and gives practical advice. "
                        "Always reference the user's actual numbers. Be concise and helpful. "
                        "Use simple language that anyone can understand."
                    ),
                },
                {"role": "user", "content": user_message},
            ],
            temperature=0.7,
            max_tokens=600,
        )
        answer = response.choices[0].message.content
        return {"answer": answer, "model": "llama-3.3-70b-versatile"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")
