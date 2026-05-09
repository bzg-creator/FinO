"""
Fix plot numbering + BudgetWise EDA — FinO Diploma Project
1. Renames conflicting plot files to correct sequence
2. Generates BudgetWise dataset EDA (plots 15-17)
Final numbering:
  01-06 : Synthetic EDA
  07-10 : Classification (binary, multiclass, confusion matrix, feature importance)
  11    : ARIMA forecast
  12    : LSTM forecast
  13    : ARIMA vs LSTM comparison
  14    : LSTM training loss
  15    : BudgetWise — category distribution
  16    : BudgetWise — monthly spending trend
  17    : BudgetWise — top categories by amount
  18    : Binary Synthetic vs Real
  19    : Multiclass Synthetic vs Real
  20    : Accuracy heatmap
"""

import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

PLOTS      = os.path.join(os.path.dirname(__file__), "plots")
REAL_PATH  = os.path.join(os.path.dirname(__file__), "budgetwise_clean.csv")

# ─── Step 1: Fix numbering ────────────────────────────────────────────────────
renames = {
    "10_arima_forecast.png"           : "11_arima_forecast.png",
    "11_lstm_forecast.png"            : "12_lstm_forecast.png",
    "12_arima_vs_lstm.png"            : "13_arima_vs_lstm.png",
    "13_lstm_training_loss.png"       : "14_lstm_training_loss.png",
    "14_dataset_comparison_categories.png" : "14b_dataset_comparison_categories.png",
    "15_binary_synth_vs_real.png"     : "18_binary_synth_vs_real.png",
    "16_multiclass_synth_vs_real.png" : "19_multiclass_synth_vs_real.png",
    "17_accuracy_heatmap.png"         : "20_accuracy_heatmap.png",
}

print("=" * 55)
print("STEP 1: Fixing file numbering")
print("=" * 55)
for old, new in renames.items():
    src = os.path.join(PLOTS, old)
    dst = os.path.join(PLOTS, new)
    if os.path.exists(src) and not os.path.exists(dst):
        os.rename(src, dst)
        print(f"  Renamed: {old} -> {new}")
    elif os.path.exists(dst):
        print(f"  Already exists: {new} (skipped)")
    else:
        print(f"  Not found: {old} (skipped)")

# ─── Step 2: Load BudgetWise ──────────────────────────────────────────────────
print("\n" + "=" * 55)
print("STEP 2: BudgetWise EDA")
print("=" * 55)

df = pd.read_csv(REAL_PATH, parse_dates=["Date"])
df["Amount"]  = df["Amount"].abs()
df["Month"]   = df["Date"].dt.to_period("M")
df["Year"]    = df["Date"].dt.year
expenses = df[df["Type"] == "Expense"].copy()

print(f"Rows         : {len(df):,}")
print(f"Date range   : {df['Date'].min().date()} to {df['Date'].max().date()}")
print(f"Categories   : {sorted(df['Category'].unique())}")
print(f"Types        : {df['Type'].value_counts().to_dict()}")
print(f"Missing vals : {df.isnull().sum().sum()}")
print()

# ─── Plot 15: Category distribution (transactions count) ─────────────────────
fig, axes = plt.subplots(1, 2, figsize=(15, 6))
fig.suptitle("BudgetWise Dataset — Category Analysis", fontsize=15, fontweight="bold")

cat_counts = expenses["Category"].value_counts()
colors = sns.color_palette("Blues_r", len(cat_counts))
bars = axes[0].barh(cat_counts.index, cat_counts.values, color=colors)
axes[0].set_title("Number of Expense Transactions per Category", fontsize=13)
axes[0].set_xlabel("Count")
for bar, val in zip(bars, cat_counts.values):
    axes[0].text(val + 5, bar.get_y() + bar.get_height()/2,
                 str(val), va="center", fontsize=9)

cat_amounts = expenses.groupby("Category")["Amount"].sum().sort_values(ascending=False)
colors2 = sns.color_palette("Greens_r", len(cat_amounts))
bars2 = axes[1].barh(cat_amounts.index, cat_amounts.values, color=colors2)
axes[1].set_title("Total Expense Amount per Category ($)", fontsize=13)
axes[1].set_xlabel("Total Amount ($)")
for bar, val in zip(bars2, cat_amounts.values):
    axes[1].text(val + 100, bar.get_y() + bar.get_height()/2,
                 f"${val:,.0f}", va="center", fontsize=9)

plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "15_budgetwise_category_distribution.png"), dpi=150)
plt.close()
print("Saved: 15_budgetwise_category_distribution.png")

# ─── Plot 16: Monthly spending trend ─────────────────────────────────────────
monthly = (expenses.groupby("Month")["Amount"]
           .sum().reset_index())
monthly["Month_dt"] = monthly["Month"].dt.to_timestamp()
monthly_avg = monthly["Amount"].mean()

fig, ax = plt.subplots(figsize=(14, 5))
ax.fill_between(monthly["Month_dt"], monthly["Amount"],
                alpha=0.25, color="#4C72B0")
ax.plot(monthly["Month_dt"], monthly["Amount"],
        marker="o", linewidth=2, color="#4C72B0", markersize=4)
ax.axhline(y=monthly_avg, color="#DD8452", linestyle="--", linewidth=1.5,
           label=f"Average: ${monthly_avg:,.0f}")
ax.set_title("BudgetWise — Monthly Total Expenses (2020–2024)", fontsize=14)
ax.set_xlabel("Month")
ax.set_ylabel("Total Amount ($)")
ax.legend(fontsize=11)
ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "16_budgetwise_monthly_trend.png"), dpi=150)
plt.close()
print("Saved: 16_budgetwise_monthly_trend.png")

# ─── Plot 17: 4-panel summary ─────────────────────────────────────────────────
fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle("BudgetWise Dataset — Complete Overview", fontsize=15, fontweight="bold")

# 17a: Expense vs Income pie
type_counts = df["Type"].value_counts()
axes[0,0].pie(type_counts, labels=type_counts.index,
              autopct="%1.1f%%", colors=["#4C72B0","#55A868"],
              startangle=90, textprops={"fontsize":12})
axes[0,0].set_title("Expense vs Income Split", fontsize=12)

# 17b: Avg amount per category
cat_avg = expenses.groupby("Category")["Amount"].mean().sort_values(ascending=False)
colors3 = sns.color_palette("Purples_r", len(cat_avg))
axes[0,1].barh(cat_avg.index, cat_avg.values, color=colors3)
axes[0,1].set_title("Average Transaction Amount per Category ($)", fontsize=12)
axes[0,1].set_xlabel("Avg Amount ($)")

# 17c: Yearly expenses
yearly = expenses.groupby("Year")["Amount"].sum()
axes[1,0].bar(yearly.index.astype(str), yearly.values,
              color=sns.color_palette("Blues_r", len(yearly)))
axes[1,0].set_title("Total Expenses by Year", fontsize=12)
axes[1,0].set_xlabel("Year")
axes[1,0].set_ylabel("Total Amount ($)")
for i, (year, val) in enumerate(yearly.items()):
    axes[1,0].text(i, val + 500, f"${val:,.0f}", ha="center", fontsize=9)

# 17d: Amount distribution boxplot
data_by_cat = [expenses[expenses["Category"] == cat]["Amount"].values
               for cat in sorted(expenses["Category"].unique())]
bp = axes[1,1].boxplot(data_by_cat, patch_artist=True,
                        labels=sorted(expenses["Category"].unique()))
colors4 = sns.color_palette("Set2", len(data_by_cat))
for patch, color in zip(bp["boxes"], colors4):
    patch.set_facecolor(color)
axes[1,1].set_title("Amount Distribution by Category", fontsize=12)
axes[1,1].set_ylabel("Amount ($)")
axes[1,1].tick_params(axis="x", rotation=30)

plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "17_budgetwise_overview.png"), dpi=150)
plt.close()
print("Saved: 17_budgetwise_overview.png")

# ─── Final file list ──────────────────────────────────────────────────────────
print("\n" + "=" * 55)
print("FINAL PLOT LIST:")
print("=" * 55)
all_plots = sorted(os.listdir(PLOTS))
for f in all_plots:
    if f.endswith(".png"):
        print(f"  {f}")

print(f"\nTotal plots: {sum(1 for f in all_plots if f.endswith('.png'))}")
print("\nDone!")
