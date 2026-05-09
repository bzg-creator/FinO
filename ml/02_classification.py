"""
Transaction Classification — FinO Diploma Project
Task 1: Binary  — Expense vs Income (Type)
Task 2: Multi-class — Expense category (8 classes, Expense-only subset)
Models: Logistic Regression, KNN, Random Forest, XGBoost
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import json
import os

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (accuracy_score, f1_score, classification_report,
                             confusion_matrix)
from xgboost import XGBClassifier

# ── paths ──────────────────────────────────────────────────────────────────
DATASET = r"C:\Users\aidyn\OneDrive\Desktop\Personal_Finance_Dataset.csv"
MODELS  = os.path.join(os.path.dirname(__file__), "models")
PLOTS   = os.path.join(os.path.dirname(__file__), "plots")
RESULTS = os.path.join(os.path.dirname(__file__), "results")
for d in [MODELS, PLOTS, RESULTS]:
    os.makedirs(d, exist_ok=True)

# ── load ───────────────────────────────────────────────────────────────────
df = pd.read_csv(DATASET, parse_dates=["Date"])
df.columns = df.columns.str.strip()
df["Amount"]     = df["Amount"].abs()
df["DayOfWeek"]  = df["Date"].dt.dayofweek
df["Month"]      = df["Date"].dt.month
df["Year"]       = df["Date"].dt.year
df["DayOfMonth"] = df["Date"].dt.day
df["IsWeekend"]  = (df["DayOfWeek"] >= 5).astype(int)
df["LogAmount"]  = np.log1p(df["Amount"])

FEATURES = ["Amount", "LogAmount", "DayOfWeek", "Month", "Year", "DayOfMonth", "IsWeekend"]

needs_scaling = {"Logistic Regression", "KNN"}
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

def run_models(X, y, label_names, task_name):
    """Train 4 models, print results, return dict."""
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_tr_sc = scaler.fit_transform(X_train)
    X_te_sc = scaler.transform(X_test)

    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "KNN":                 KNeighborsClassifier(n_neighbors=7),
        "Random Forest":       RandomForestClassifier(n_estimators=200, random_state=42),
        "XGBoost":             XGBClassifier(n_estimators=200, max_depth=6,
                                             learning_rate=0.1, random_state=42,
                                             eval_metric="mlogloss", verbosity=0),
    }

    results = {}
    best_acc, best_name, best_pred = 0, "", None

    print(f"\n{'='*55}")
    print(f"  {task_name}")
    print(f"  Train: {len(X_train)} | Test: {len(X_test)} | Classes: {len(label_names)}")
    print(f"{'='*55}")

    for name, model in models.items():
        Xtr = X_tr_sc if name in needs_scaling else X_train
        Xte = X_te_sc  if name in needs_scaling else X_test

        cv_scores = cross_val_score(model, Xtr, y_train, cv=cv, scoring="accuracy")
        model.fit(Xtr, y_train)
        y_pred = model.predict(Xte)

        acc = accuracy_score(y_test, y_pred)
        f1  = f1_score(y_test, y_pred, average="weighted")

        results[name] = {
            "Accuracy":      round(acc, 4),
            "F1 (weighted)": round(f1, 4),
            "CV Mean":       round(cv_scores.mean(), 4),
            "CV Std":        round(cv_scores.std(), 4),
        }

        print(f"\n  {name}")
        print(f"  Accuracy : {acc:.4f}  |  F1 : {f1:.4f}  |  CV : {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
        print(classification_report(y_test, y_pred, target_names=label_names))

        if acc > best_acc:
            best_acc, best_name, best_pred = acc, name, y_pred
            best_model = model
            best_Xte   = Xte
            best_ytest = y_test

        joblib.dump(model, os.path.join(MODELS, f"{task_name[:4]}_{name.replace(' ','_')}.pkl"))

    joblib.dump(scaler, os.path.join(MODELS, f"{task_name[:4]}_scaler.pkl"))
    return results, best_name, best_pred, best_ytest, label_names

# ════════════════════════════════════════════════════════════════════════════
# TASK 1 — Binary: Expense vs Income
# ════════════════════════════════════════════════════════════════════════════
X_bin = df[FEATURES].values
y_bin = (df["Type"] == "Expense").astype(int).values
label_bin = ["Income", "Expense"]

res_bin, best_bin, pred_bin, ytest_bin, _ = run_models(
    X_bin, y_bin, label_bin, "Task 1 — Expense vs Income (Binary)")

# ════════════════════════════════════════════════════════════════════════════
# TASK 2 — Multi-class: Expense categories (8 classes)
# ════════════════════════════════════════════════════════════════════════════
expense_cats = ["Entertainment", "Food & Drink", "Health & Fitness",
                "Rent", "Shopping", "Travel", "Utilities"]
df_exp = df[df["Category"].isin(expense_cats)].copy()

le = LabelEncoder()
y_multi = le.fit_transform(df_exp["Category"].values)
X_multi = df_exp[FEATURES].values
joblib.dump(le, os.path.join(MODELS, "label_encoder_multiclass.pkl"))

res_multi, best_multi, pred_multi, ytest_multi, labels_multi = run_models(
    X_multi, y_multi, list(le.classes_), "Task 2 — Expense Category (7 classes)")

# ── save results ───────────────────────────────────────────────────────────
all_results = {"Binary": res_bin, "Multiclass": res_multi}
with open(os.path.join(RESULTS, "classification_results.json"), "w") as f:
    json.dump(all_results, f, indent=2)

df_bin   = pd.DataFrame(res_bin).T.reset_index().rename(columns={"index": "Model"})
df_multi = pd.DataFrame(res_multi).T.reset_index().rename(columns={"index": "Model"})
df_bin.to_csv(os.path.join(RESULTS,   "classification_binary_results.csv"),     index=False)
df_multi.to_csv(os.path.join(RESULTS, "classification_multiclass_results.csv"), index=False)

print("\n\nSUMMARY — Binary (Expense vs Income):")
print(df_bin.to_string(index=False))
print("\nSUMMARY — Multiclass (Expense Categories):")
print(df_multi.to_string(index=False))

# ── plot 1: binary comparison ──────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(9, 5))
names = list(res_bin.keys())
accs  = [res_bin[n]["Accuracy"] for n in names]
f1s   = [res_bin[n]["F1 (weighted)"] for n in names]
x     = np.arange(len(names))
w     = 0.35

b1 = ax.bar(x - w/2, accs, w, label="Accuracy",  color="#4C72B0")
b2 = ax.bar(x + w/2, f1s,  w, label="F1 Score",  color="#DD8452")
ax.set_xticks(x); ax.set_xticklabels(names, rotation=15, ha="right")
ax.set_ylim(0, 1.15); ax.set_ylabel("Score")
ax.set_title("Binary Classification: Expense vs Income", fontsize=14)
ax.legend(); ax.grid(axis="y", alpha=0.3)
for bar in list(b1) + list(b2):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
            f"{bar.get_height():.3f}", ha="center", va="bottom", fontsize=8)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "07_binary_classification.png"), dpi=150)
plt.close()
print("\nSaved: 07_binary_classification.png")

# ── plot 2: multiclass comparison ─────────────────────────────────────────
fig, ax = plt.subplots(figsize=(9, 5))
names = list(res_multi.keys())
accs  = [res_multi[n]["Accuracy"] for n in names]
f1s   = [res_multi[n]["F1 (weighted)"] for n in names]
x     = np.arange(len(names))

b1 = ax.bar(x - w/2, accs, w, label="Accuracy",  color="#4C72B0")
b2 = ax.bar(x + w/2, f1s,  w, label="F1 Score",  color="#DD8452")
ax.set_xticks(x); ax.set_xticklabels(names, rotation=15, ha="right")
ax.set_ylim(0, 1.15); ax.set_ylabel("Score")
ax.set_title("Multi-class Classification: Expense Categories (7 classes)", fontsize=14)
ax.legend(); ax.grid(axis="y", alpha=0.3)
for bar in list(b1) + list(b2):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
            f"{bar.get_height():.3f}", ha="center", va="bottom", fontsize=8)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "08_multiclass_classification.png"), dpi=150)
plt.close()
print("Saved: 08_multiclass_classification.png")

# ── plot 3: confusion matrix — binary best model ───────────────────────────
df2 = df.copy()
X_b = df2[FEATURES].values
y_b = (df2["Type"] == "Expense").astype(int).values
_, X_te_b, _, y_te_b = train_test_split(X_b, y_b, test_size=0.2,
                                         random_state=42, stratify=y_b)
sc2 = joblib.load(os.path.join(MODELS, "Task_scaler.pkl")) if os.path.exists(
    os.path.join(MODELS, "Task_scaler.pkl")) else StandardScaler().fit(X_b)

best_bin_model = joblib.load(os.path.join(MODELS,
    f"Task_{best_bin.replace(' ','_')}.pkl")) if os.path.exists(
    os.path.join(MODELS, f"Task_{best_bin.replace(' ','_')}.pkl")) else None

cm = confusion_matrix(ytest_bin, pred_bin)
cm_pct = cm.astype(float) / cm.sum(axis=1, keepdims=True)
fig, ax = plt.subplots(figsize=(6, 5))
sns.heatmap(cm_pct, annot=True, fmt=".2f", cmap="Blues",
            xticklabels=label_bin, yticklabels=label_bin, ax=ax)
ax.set_title(f"Confusion Matrix — {best_bin} (Binary)", fontsize=13)
ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "09_confusion_matrix_binary.png"), dpi=150)
plt.close()
print("Saved: 09_confusion_matrix_binary.png")

# ── plot 4: feature importance (Random Forest, binary) ────────────────────
rf_bin = joblib.load(os.path.join(MODELS, "Task_Random_Forest.pkl")) if os.path.exists(
    os.path.join(MODELS, "Task_Random_Forest.pkl")) else RandomForestClassifier(
        n_estimators=200, random_state=42).fit(X_bin, y_bin)

try:
    importances = rf_bin.feature_importances_
    feat_df = pd.DataFrame({"Feature": FEATURES, "Importance": importances})
    feat_df = feat_df.sort_values("Importance", ascending=False)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(feat_df["Feature"], feat_df["Importance"], color="#4C72B0")
    ax.set_title("Feature Importance — Random Forest (Binary)", fontsize=14)
    ax.set_xlabel("Importance")
    ax.invert_yaxis()
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS, "10_feature_importance.png"), dpi=150)
    plt.close()
    print("Saved: 10_feature_importance.png")
except Exception:
    pass

print("\nClassification complete. Results saved to:", RESULTS)
