"""
Synthetic vs Real Dataset Comparison — FinO Diploma Project
Runs same 4 classification models on both datasets and compares results.
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import json
import os

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score
from xgboost import XGBClassifier

SYNTH_PATH = r"C:\Users\aidyn\OneDrive\Desktop\Personal_Finance_Dataset.csv"
REAL_PATH  = os.path.join(os.path.dirname(__file__), "budgetwise_clean.csv")
PLOTS      = os.path.join(os.path.dirname(__file__), "plots")
RESULTS    = os.path.join(os.path.dirname(__file__), "results")
os.makedirs(PLOTS, exist_ok=True)
os.makedirs(RESULTS, exist_ok=True)

# ── feature engineering ────────────────────────────────────────────────────
def build_features(df):
    df = df.copy()
    df["Date"]      = pd.to_datetime(df["Date"])
    df["Amount"]    = df["Amount"].abs()
    df["LogAmount"] = np.log1p(df["Amount"])
    df["DayOfWeek"] = df["Date"].dt.dayofweek
    df["Month"]     = df["Date"].dt.month
    df["Year"]      = df["Date"].dt.year
    df["DayOfMonth"]= df["Date"].dt.day
    df["IsWeekend"] = (df["DayOfWeek"] >= 5).astype(int)
    df["IsIncome"]  = (df["Type"] == "Income").astype(int)
    return df

FEATURES_BIN   = ["Amount", "LogAmount", "DayOfWeek", "Month",
                  "Year", "DayOfMonth", "IsWeekend"]
FEATURES_MULTI = ["Amount", "LogAmount", "DayOfWeek", "Month",
                  "Year", "DayOfMonth", "IsWeekend", "IsIncome"]

EXPENSE_CATS_SYNTH = ["Entertainment", "Food & Drink", "Health & Fitness",
                      "Rent", "Shopping", "Travel", "Utilities"]
EXPENSE_CATS_REAL  = ["Food & Drink", "Entertainment", "Education",
                      "Health & Fitness", "Utilities", "Rent",
                      "Transport", "Shopping", "Other"]

needs_scaling = {"Logistic Regression", "KNN"}
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

def evaluate(X, y, label_names, ds_name, task):
    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "KNN":                 KNeighborsClassifier(n_neighbors=7),
        "Random Forest":       RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1),
        "XGBoost":             XGBClassifier(n_estimators=200, max_depth=6, learning_rate=0.1,
                                             random_state=42, eval_metric="mlogloss", verbosity=0),
    }
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y)
    scaler = StandardScaler()
    Xtr_sc = scaler.fit_transform(X_train)
    Xte_sc = scaler.transform(X_test)

    results = {}
    for name, model in models.items():
        Xtr = Xtr_sc if name in needs_scaling else X_train
        Xte = Xte_sc if name in needs_scaling else X_test
        cv_sc = cross_val_score(model, Xtr, y_train, cv=cv, scoring="accuracy")
        model.fit(Xtr, y_train)
        y_pred = model.predict(Xte)
        results[name] = {
            "Accuracy": round(accuracy_score(y_test, y_pred), 4),
            "F1":       round(f1_score(y_test, y_pred, average="weighted"), 4),
            "CV":       round(cv_sc.mean(), 4),
        }
        print(f"  [{ds_name}] {name:22s} Acc={results[name]['Accuracy']:.4f}  F1={results[name]['F1']:.4f}")
    return results

# ════════════════════════════════════════════════════════════════════════════
# LOAD DATASETS
# ════════════════════════════════════════════════════════════════════════════
synth = build_features(pd.read_csv(SYNTH_PATH))
real  = build_features(pd.read_csv(REAL_PATH))

print(f"Synthetic : {len(synth):,} rows")
print(f"Real      : {len(real):,} rows\n")

# ════════════════════════════════════════════════════════════════════════════
# TASK 1: Binary — Expense vs Income
# ════════════════════════════════════════════════════════════════════════════
print("=" * 55)
print("TASK 1 — Binary: Expense vs Income")
print("=" * 55)

y_bin_s = (synth["Type"] == "Expense").astype(int).values
y_bin_r = (real["Type"]  == "Expense").astype(int).values

res_bin_s = evaluate(synth[FEATURES_BIN].values, y_bin_s, ["Income","Expense"], "Synthetic", "Binary")
res_bin_r = evaluate(real[FEATURES_BIN].values,  y_bin_r, ["Income","Expense"], "Real",      "Binary")

# ════════════════════════════════════════════════════════════════════════════
# TASK 2: Multi-class — Expense categories
# ════════════════════════════════════════════════════════════════════════════
print("\n" + "=" * 55)
print("TASK 2 — Multi-class: Expense Categories")
print("=" * 55)

df_s = synth[synth["Category"].isin(EXPENSE_CATS_SYNTH)].copy()
df_r = real[real["Category"].isin(EXPENSE_CATS_REAL)].copy()

le_s = LabelEncoder(); y_s = le_s.fit_transform(df_s["Category"].values)
le_r = LabelEncoder(); y_r = le_r.fit_transform(df_r["Category"].values)

res_multi_s = evaluate(df_s[FEATURES_MULTI].values, y_s, list(le_s.classes_), "Synthetic", "Multi")
res_multi_r = evaluate(df_r[FEATURES_MULTI].values, y_r, list(le_r.classes_), "Real",      "Multi")

# ── save results ───────────────────────────────────────────────────────────
comparison = {
    "Binary":     {"Synthetic": res_bin_s,   "Real": res_bin_r},
    "Multiclass": {"Synthetic": res_multi_s, "Real": res_multi_r},
}
with open(os.path.join(RESULTS, "comparison_results.json"), "w") as f:
    json.dump(comparison, f, indent=2)

# ── plot 1: binary comparison ──────────────────────────────────────────────
model_names = list(res_bin_s.keys())
x = np.arange(len(model_names))
w = 0.35

fig, ax = plt.subplots(figsize=(11, 5))
b1 = ax.bar(x - w/2, [res_bin_s[m]["Accuracy"] for m in model_names], w,
            label="Synthetic", color="#4C72B0", alpha=0.85)
b2 = ax.bar(x + w/2, [res_bin_r[m]["Accuracy"] for m in model_names], w,
            label="Real (BudgetWise)", color="#55A868", alpha=0.85)
ax.set_xticks(x); ax.set_xticklabels(model_names, rotation=15, ha="right")
ax.set_ylim(0, 1.15); ax.set_ylabel("Accuracy")
ax.set_title("Binary Classification: Synthetic vs Real Dataset", fontsize=14)
ax.legend(); ax.grid(axis="y", alpha=0.3)
ax.axhline(y=0.5, color="red", linestyle="--", alpha=0.4, label="Random baseline (50%)")
for bar in list(b1) + list(b2):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
            f"{bar.get_height():.3f}", ha="center", va="bottom", fontsize=8)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "15_binary_synth_vs_real.png"), dpi=150)
plt.close()
print("\nSaved: 15_binary_synth_vs_real.png")

# ── plot 2: multiclass comparison ─────────────────────────────────────────
fig, ax = plt.subplots(figsize=(11, 5))
b1 = ax.bar(x - w/2, [res_multi_s[m]["Accuracy"] for m in model_names], w,
            label="Synthetic", color="#4C72B0", alpha=0.85)
b2 = ax.bar(x + w/2, [res_multi_r[m]["Accuracy"] for m in model_names], w,
            label="Real (BudgetWise)", color="#55A868", alpha=0.85)
ax.set_xticks(x); ax.set_xticklabels(model_names, rotation=15, ha="right")
ax.set_ylim(0, 1.15); ax.set_ylabel("Accuracy")
ax.set_title("Multi-class Classification: Synthetic vs Real Dataset", fontsize=14)
ax.legend(); ax.grid(axis="y", alpha=0.3)
for bar in list(b1) + list(b2):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
            f"{bar.get_height():.3f}", ha="center", va="bottom", fontsize=8)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "16_multiclass_synth_vs_real.png"), dpi=150)
plt.close()
print("Saved: 16_multiclass_synth_vs_real.png")

# ── plot 3: heatmap summary ────────────────────────────────────────────────
tasks   = ["Binary\nSynthetic", "Binary\nReal", "Multiclass\nSynthetic", "Multiclass\nReal"]
results = [
    [res_bin_s[m]["Accuracy"]   for m in model_names],
    [res_bin_r[m]["Accuracy"]   for m in model_names],
    [res_multi_s[m]["Accuracy"] for m in model_names],
    [res_multi_r[m]["Accuracy"] for m in model_names],
]
heat_df = pd.DataFrame(results, index=tasks, columns=model_names)

fig, ax = plt.subplots(figsize=(10, 5))
sns.heatmap(heat_df, annot=True, fmt=".3f", cmap="YlGnBu",
            vmin=0, vmax=1, ax=ax, linewidths=0.5)
ax.set_title("Accuracy Heatmap: All Models × All Tasks × Both Datasets", fontsize=13)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "17_accuracy_heatmap.png"), dpi=150)
plt.close()
print("Saved: 17_accuracy_heatmap.png")

# ── print final summary ────────────────────────────────────────────────────
print("\n" + "="*55)
print("FINAL SUMMARY")
print("="*55)
print(f"\nBinary — Best model: Random Forest")
print(f"  Synthetic : {res_bin_s['Random Forest']['Accuracy']*100:.1f}%")
print(f"  Real      : {res_bin_r['Random Forest']['Accuracy']*100:.1f}%")
print(f"\nMulticlass — Best model: Random Forest")
print(f"  Synthetic : {res_multi_s['Random Forest']['Accuracy']*100:.1f}%")
print(f"  Real      : {res_multi_r['Random Forest']['Accuracy']*100:.1f}%")
