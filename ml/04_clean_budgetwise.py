"""
BudgetWise Dataset Cleaning — FinO Diploma Project
Input : budgetwise_finance_dataset.csv (raw, 15900 rows, messy)
Output: budgetwise_clean.csv (cleaned, standardized)
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os
import re
from datetime import datetime

RAW     = r"C:\Users\aidyn\Downloads\budgetwise_finance_dataset.csv"
OUT     = os.path.join(os.path.dirname(__file__), "budgetwise_clean.csv")
PLOTS   = os.path.join(os.path.dirname(__file__), "plots")
os.makedirs(PLOTS, exist_ok=True)

# ── load ───────────────────────────────────────────────────────────────────
df = pd.read_csv(RAW, encoding="latin-1")
df.columns = df.columns.str.strip().str.lower()
print(f"Raw rows: {len(df)}")
print(f"Columns : {list(df.columns)}")

# ── 1. clean amount ────────────────────────────────────────────────────────
def clean_amount(val):
    if pd.isna(val):
        return np.nan
    s = str(val).replace("Rs.", "").replace("₹", "").replace("$", "").replace(",", "").strip()
    try:
        v = float(s)
        return v if 1 <= v <= 500_000 else np.nan  # remove outliers
    except ValueError:
        return np.nan

df["amount"] = df["amount"].apply(clean_amount)

# ── 2. clean date ──────────────────────────────────────────────────────────
def parse_date(val):
    if pd.isna(val) or str(val).strip() == "":
        return pd.NaT
    val = str(val).strip()
    # fix 2-digit year like "31-12-23" → "31-12-2023"
    val = re.sub(r"^(\d{2})-(\d{2})-(\d{2})$",
                 lambda m: f"{m.group(1)}-{m.group(2)}-20{m.group(3)}", val)
    for fmt in ["%Y-%m-%d", "%m/%d/%Y", "%d-%m-%Y", "%d/%m/%Y",
                "%m/%d/%y", "%d-%m-%y", "%Y/%m/%d"]:
        try:
            return datetime.strptime(val, fmt)
        except ValueError:
            continue
    return pd.NaT

df["date"] = df["date"].apply(parse_date)
df["date"] = pd.to_datetime(df["date"], errors="coerce")

# ── 3. standardize categories ──────────────────────────────────────────────
CAT_MAP = {
    # Food
    "food": "Food & Drink", "fod": "Food & Drink", "foodd": "Food & Drink",
    "foods": "Food & Drink", "food & drink": "Food & Drink", "foood": "Food & Drink",

    # Entertainment
    "entertainment": "Entertainment", "entertain": "Entertainment",
    "entrtnmnt": "Entertainment", "ent": "Entertainment",

    # Education
    "education": "Education", "educaton": "Education", "edu": "Education",
    "edcation": "Education", "eduction": "Education",

    # Health
    "health": "Health & Fitness", "helth": "Health & Fitness",
    "health & fitness": "Health & Fitness", "healthcare": "Health & Fitness",
    "hlth": "Health & Fitness",

    # Utilities
    "utilities": "Utilities", "utilties": "Utilities", "utlities": "Utilities",
    "utility": "Utilities", "utities": "Utilities", "utilis": "Utilities",

    # Rent / Housing
    "rent": "Rent", "rentt": "Rent", "housing": "Rent", "rnt": "Rent",

    # Transport
    "transport": "Transport", "transportation": "Transport",
    "travel": "Transport", "trnsport": "Transport",

    # Shopping
    "shopping": "Shopping", "shoping": "Shopping", "shop": "Shopping",

    # Salary / Income
    "salary": "Salary", "freelance": "Salary", "bonus": "Salary",
    "income": "Salary",

    # Investment
    "investment": "Investment", "invest": "Investment", "investing": "Investment",

    # Others
    "others": "Other", "other": "Other", "misc": "Other",
    "miscellaneous": "Other", "o": "Other",
}

KEEP_CATS = ["Food & Drink", "Entertainment", "Education",
             "Health & Fitness", "Utilities", "Rent",
             "Transport", "Shopping", "Salary", "Investment", "Other"]

def standardize_cat(val):
    if pd.isna(val):
        return np.nan
    return CAT_MAP.get(str(val).strip().lower(), np.nan)

df["category"] = df["category"].apply(standardize_cat)

# ── 4. standardize transaction type ───────────────────────────────────────
df["transaction_type"] = df["transaction_type"].str.strip().str.title()
df = df[df["transaction_type"].isin(["Expense", "Income"])]

# ── 5. drop rows with nulls in key columns ────────────────────────────────
before = len(df)
df = df.dropna(subset=["date", "amount", "category"])
df = df[df["category"].isin(KEEP_CATS)]
after = len(df)
print(f"\nRows after cleaning: {after} (removed {before - after})")

# ── 6. filter date range ───────────────────────────────────────────────────
df = df[(df["date"] >= "2020-01-01") & (df["date"] <= "2024-12-31")]
df = df.sort_values("date").reset_index(drop=True)

# ── 7. rename to match main dataset ───────────────────────────────────────
df = df.rename(columns={"date": "Date", "amount": "Amount",
                         "category": "Category", "transaction_type": "Type"})
df["Date"] = pd.to_datetime(df["Date"])

print(f"\nFinal rows   : {len(df)}")
print(f"Date range   : {df['Date'].min().date()} → {df['Date'].max().date()}")
print(f"Categories   : {sorted(df['Category'].unique())}")
print(f"Types        : {sorted(df['Type'].unique())}")
print(f"Missing vals : {df[['Date','Amount','Category','Type']].isnull().sum().sum()}")
print(f"\nCategory distribution:")
print(df["Category"].value_counts())

# ── save ───────────────────────────────────────────────────────────────────
df[["Date", "Amount", "Category", "Type"]].to_csv(OUT, index=False)
print(f"\nSaved clean dataset: {OUT}")

# ── plot: category distribution comparison ─────────────────────────────────
fig, axes = plt.subplots(1, 2, figsize=(16, 6))

# synthetic
synth = pd.read_csv(r"C:\Users\aidyn\OneDrive\Desktop\Personal_Finance_Dataset.csv")
synth_counts = synth["Category"].value_counts()
axes[0].barh(synth_counts.index, synth_counts.values, color="#4C72B0")
axes[0].set_title("Synthetic Dataset\n(1,500 transactions)", fontsize=13)
axes[0].set_xlabel("Count")
for i, v in enumerate(synth_counts.values):
    axes[0].text(v + 1, i, str(v), va="center", fontsize=8)

# real
real_counts = df["Category"].value_counts()
axes[1].barh(real_counts.index, real_counts.values, color="#55A868")
axes[1].set_title(f"BudgetWise Dataset\n({len(df):,} transactions, after cleaning)", fontsize=13)
axes[1].set_xlabel("Count")
for i, v in enumerate(real_counts.values):
    axes[1].text(v + 1, i, str(v), va="center", fontsize=8)

plt.suptitle("Dataset Comparison: Category Distribution", fontsize=14, fontweight="bold")
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "14_dataset_comparison_categories.png"), dpi=150)
plt.close()
print("Saved: 14_dataset_comparison_categories.png")
