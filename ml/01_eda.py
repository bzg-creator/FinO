"""
Exploratory Data Analysis — FinO Diploma Project
Dataset: Personal_Finance_Dataset.csv (1500 transactions, 2020-2024)
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os

# ── paths ──────────────────────────────────────────────────────────────────
DATASET = r"C:\Users\aidyn\OneDrive\Desktop\Personal_Finance_Dataset.csv"
PLOTS   = os.path.join(os.path.dirname(__file__), "plots")
os.makedirs(PLOTS, exist_ok=True)

# ── load ───────────────────────────────────────────────────────────────────
df = pd.read_csv(DATASET, parse_dates=["Date"])
df.columns = df.columns.str.strip()
df["Month"]  = df["Date"].dt.to_period("M")
df["Year"]   = df["Date"].dt.year
df["Amount"] = df["Amount"].abs()

print("=" * 55)
print("DATASET OVERVIEW")
print("=" * 55)
print(f"Rows         : {len(df)}")
print(f"Columns      : {list(df.columns)}")
print(f"Date range   : {df['Date'].min().date()} → {df['Date'].max().date()}")
print(f"Categories   : {sorted(df['Category'].unique())}")
print(f"Types        : {sorted(df['Type'].unique())}")
print(f"Missing vals : {df.isnull().sum().sum()}")
print(f"Duplicates   : {df.duplicated().sum()}")
print()
print(df.describe())

# ── 1. transactions per category ───────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 5))
cat_counts = df["Category"].value_counts()
sns.barplot(x=cat_counts.values, y=cat_counts.index, palette="Blues_r", ax=ax)
ax.set_title("Number of Transactions per Category", fontsize=14)
ax.set_xlabel("Count")
ax.set_ylabel("")
for i, v in enumerate(cat_counts.values):
    ax.text(v + 5, i, str(v), va="center")
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "01_transactions_per_category.png"), dpi=150)
plt.close()
print("Saved: 01_transactions_per_category.png")

# ── 2. expense vs income split ─────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(6, 6))
type_counts = df["Type"].value_counts()
ax.pie(type_counts, labels=type_counts.index, autopct="%1.1f%%",
       colors=["#4C72B0", "#DD8452"], startangle=90)
ax.set_title("Expense vs Income Split", fontsize=14)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "02_expense_income_split.png"), dpi=150)
plt.close()
print("Saved: 02_expense_income_split.png")

# ── 3. monthly spending trend ──────────────────────────────────────────────
monthly = (df[df["Type"] == "Expense"]
           .groupby("Month")["Amount"].sum()
           .reset_index())
monthly["Month_dt"] = monthly["Month"].dt.to_timestamp()

fig, ax = plt.subplots(figsize=(14, 5))
ax.plot(monthly["Month_dt"], monthly["Amount"], marker="o", linewidth=1.5,
        color="#4C72B0", markersize=3)
ax.set_title("Monthly Total Expenses (2020–2024)", fontsize=14)
ax.set_xlabel("Month")
ax.set_ylabel("Total Amount")
ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "03_monthly_spending_trend.png"), dpi=150)
plt.close()
print("Saved: 03_monthly_spending_trend.png")

# ── 4. average amount per category ─────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 5))
cat_avg = df.groupby("Category")["Amount"].mean().sort_values(ascending=False)
sns.barplot(x=cat_avg.values, y=cat_avg.index, palette="Greens_r", ax=ax)
ax.set_title("Average Transaction Amount per Category", fontsize=14)
ax.set_xlabel("Average Amount")
ax.set_ylabel("")
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "04_avg_amount_per_category.png"), dpi=150)
plt.close()
print("Saved: 04_avg_amount_per_category.png")

# ── 5. spending by year ────────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(8, 5))
yearly = df[df["Type"] == "Expense"].groupby("Year")["Amount"].sum()
sns.barplot(x=yearly.index, y=yearly.values, palette="Purples_r", ax=ax)
ax.set_title("Total Expenses by Year", fontsize=14)
ax.set_xlabel("Year")
ax.set_ylabel("Total Amount")
for i, v in enumerate(yearly.values):
    ax.text(i, v + 500, f"{v:,.0f}", ha="center", fontsize=9)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "05_yearly_expenses.png"), dpi=150)
plt.close()
print("Saved: 05_yearly_expenses.png")

# ── 6. amount distribution (boxplot) ───────────────────────────────────────
expenses = df[df["Type"] == "Expense"]
fig, ax = plt.subplots(figsize=(12, 6))
expenses.boxplot(column="Amount", by="Category", ax=ax, grid=False)
ax.set_title("Amount Distribution by Category (Expenses)", fontsize=14)
plt.suptitle("")
ax.set_xlabel("")
ax.set_ylabel("Amount")
plt.xticks(rotation=30, ha="right")
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "06_boxplot_by_category.png"), dpi=150)
plt.close()
print("Saved: 06_boxplot_by_category.png")

print("\nEDA complete. All plots saved to:", PLOTS)
