"""
Expense Forecasting — FinO Diploma Project
Models: ARIMA (baseline) + LSTM via PyTorch
Target: monthly total expenses, 3-month ahead forecast
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import json
import os
import warnings
warnings.filterwarnings("ignore")

import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import adfuller
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib

# ── paths ──────────────────────────────────────────────────────────────────
DATASET = r"C:\Users\aidyn\OneDrive\Desktop\Personal_Finance_Dataset.csv"
MODELS  = os.path.join(os.path.dirname(__file__), "models")
PLOTS   = os.path.join(os.path.dirname(__file__), "plots")
RESULTS = os.path.join(os.path.dirname(__file__), "results")
for d in [MODELS, PLOTS, RESULTS]:
    os.makedirs(d, exist_ok=True)

torch.manual_seed(42)
np.random.seed(42)

# ── load & aggregate monthly ───────────────────────────────────────────────
df = pd.read_csv(DATASET, parse_dates=["Date"])
df.columns = df.columns.str.strip()
df["Amount"] = df["Amount"].abs()

monthly = (df[df["Type"] == "Expense"]
           .groupby(df["Date"].dt.to_period("M"))["Amount"]
           .sum()
           .reset_index())
monthly.columns = ["Month", "Total"]
monthly["Month"] = monthly["Month"].dt.to_timestamp()
monthly = monthly.sort_values("Month").reset_index(drop=True)

print(f"Monthly time series: {len(monthly)} points")
print(f"Range: {monthly['Month'].min().date()} → {monthly['Month'].max().date()}")
print(monthly["Total"].describe())

# ── stationarity check ─────────────────────────────────────────────────────
adf_result = adfuller(monthly["Total"])
print(f"\nADF Statistic : {adf_result[0]:.4f}")
print(f"p-value       : {adf_result[1]:.4f}")
print("Series is", "stationary" if adf_result[1] < 0.05 else "non-stationary")

# ── train/test split (80/20) ───────────────────────────────────────────────
split = int(len(monthly) * 0.8)
train_ts = monthly["Total"].values[:split]
test_ts  = monthly["Total"].values[split:]
print(f"\nTrain: {split} months | Test: {len(test_ts)} months")

# ════════════════════════════════════════════════════════════════════════════
# MODEL 1 — ARIMA
# ════════════════════════════════════════════════════════════════════════════
print("\n" + "═"*45)
print("ARIMA (2,1,2)")
print("═"*45)

arima_model = ARIMA(train_ts, order=(2, 1, 2))
arima_fit   = arima_model.fit()
arima_pred  = arima_fit.forecast(steps=len(test_ts))

arima_rmse = np.sqrt(mean_squared_error(test_ts, arima_pred))
arima_mae  = mean_absolute_error(test_ts, arima_pred)
arima_r2   = r2_score(test_ts, arima_pred)
arima_mape = np.mean(np.abs((test_ts - arima_pred) / test_ts)) * 100

print(f"RMSE : {arima_rmse:.2f}")
print(f"MAE  : {arima_mae:.2f}")
print(f"R²   : {arima_r2:.4f}")
print(f"MAPE : {arima_mape:.2f}%")

arima_fit.save(os.path.join(MODELS, "arima_model.pkl"))

# ════════════════════════════════════════════════════════════════════════════
# MODEL 2 — LSTM (PyTorch)
# ════════════════════════════════════════════════════════════════════════════
print("\n" + "═"*45)
print("LSTM (PyTorch)")
print("═"*45)

LOOK_BACK = 6
EPOCHS    = 150
LR        = 0.001
DEVICE    = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Device: {DEVICE}")

scaler_ts = MinMaxScaler()
series_scaled = scaler_ts.fit_transform(monthly["Total"].values.reshape(-1, 1)).flatten()

def make_sequences(data, look_back):
    X, y = [], []
    for i in range(look_back, len(data)):
        X.append(data[i - look_back:i])
        y.append(data[i])
    return np.array(X, dtype=np.float32), np.array(y, dtype=np.float32)

X_seq, y_seq = make_sequences(series_scaled, LOOK_BACK)
X_seq = X_seq.reshape(X_seq.shape[0], LOOK_BACK, 1)

split_seq = int(len(X_seq) * 0.8)
X_tr = torch.tensor(X_seq[:split_seq])
y_tr = torch.tensor(y_seq[:split_seq])
X_te = torch.tensor(X_seq[split_seq:])
y_te = torch.tensor(y_seq[split_seq:])

train_loader = DataLoader(TensorDataset(X_tr, y_tr), batch_size=8, shuffle=True)


class LSTMModel(nn.Module):
    def __init__(self, input_size=1, hidden_size=64, num_layers=2, dropout=0.2):
        super().__init__()
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers,
                            batch_first=True, dropout=dropout)
        self.fc   = nn.Linear(hidden_size, 1)

    def forward(self, x):
        out, _ = self.lstm(x)
        return self.fc(out[:, -1, :])


lstm_model = LSTMModel().to(DEVICE)
optimizer  = torch.optim.Adam(lstm_model.parameters(), lr=LR)
criterion  = nn.MSELoss()

train_losses, val_losses = [], []
best_val_loss = float("inf")
patience_counter = 0
PATIENCE = 15

for epoch in range(EPOCHS):
    lstm_model.train()
    epoch_loss = 0.0
    for xb, yb in train_loader:
        xb, yb = xb.to(DEVICE), yb.to(DEVICE)
        optimizer.zero_grad()
        pred = lstm_model(xb).squeeze()
        loss = criterion(pred, yb)
        loss.backward()
        optimizer.step()
        epoch_loss += loss.item()

    lstm_model.eval()
    with torch.no_grad():
        val_pred = lstm_model(X_te.to(DEVICE)).squeeze()
        val_loss = criterion(val_pred, y_te.to(DEVICE)).item()

    train_losses.append(epoch_loss / len(train_loader))
    val_losses.append(val_loss)

    if val_loss < best_val_loss:
        best_val_loss = val_loss
        torch.save(lstm_model.state_dict(), os.path.join(MODELS, "lstm_best.pt"))
        patience_counter = 0
    else:
        patience_counter += 1
        if patience_counter >= PATIENCE:
            print(f"Early stopping at epoch {epoch+1}")
            break

    if (epoch + 1) % 20 == 0:
        print(f"Epoch {epoch+1:3d} | Train Loss: {train_losses[-1]:.6f} | Val Loss: {val_loss:.6f}")

# load best weights
lstm_model.load_state_dict(torch.load(os.path.join(MODELS, "lstm_best.pt"),
                                      map_location=DEVICE))
lstm_model.eval()
with torch.no_grad():
    lstm_pred_scaled = lstm_model(X_te.to(DEVICE)).squeeze().cpu().numpy()

lstm_pred   = scaler_ts.inverse_transform(lstm_pred_scaled.reshape(-1, 1)).flatten()
y_te_actual = scaler_ts.inverse_transform(y_te.numpy().reshape(-1, 1)).flatten()

lstm_rmse = np.sqrt(mean_squared_error(y_te_actual, lstm_pred))
lstm_mae  = mean_absolute_error(y_te_actual, lstm_pred)
lstm_r2   = r2_score(y_te_actual, lstm_pred)
lstm_mape = np.mean(np.abs((y_te_actual - lstm_pred) / y_te_actual)) * 100

print(f"\nRMSE : {lstm_rmse:.2f}")
print(f"MAE  : {lstm_mae:.2f}")
print(f"R²   : {lstm_r2:.4f}")
print(f"MAPE : {lstm_mape:.2f}%")

joblib.dump(scaler_ts, os.path.join(MODELS, "scaler_timeseries.pkl"))

# ── save results ───────────────────────────────────────────────────────────
forecast_results = {
    "ARIMA": {"RMSE": float(round(arima_rmse,2)), "MAE": float(round(arima_mae,2)),
               "R2":  float(round(arima_r2,4)),   "MAPE": float(round(arima_mape,2))},
    "LSTM":  {"RMSE": float(round(lstm_rmse,2)),  "MAE": float(round(lstm_mae,2)),
               "R2":  float(round(lstm_r2,4)),    "MAPE": float(round(lstm_mape,2))},
}
with open(os.path.join(RESULTS, "forecasting_results.json"), "w") as f:
    json.dump(forecast_results, f, indent=2)
pd.DataFrame(forecast_results).T.to_csv(os.path.join(RESULTS, "forecasting_results.csv"))

print("\nForecasting Results:")
print(pd.DataFrame(forecast_results).T)

# ── plot 1: ARIMA forecast ─────────────────────────────────────────────────
test_dates = monthly["Month"].values[split:]

fig, ax = plt.subplots(figsize=(12, 5))
ax.plot(monthly["Month"], monthly["Total"], color="gray", alpha=0.4,
        linewidth=1, label="Full Series")
ax.plot(test_dates, test_ts,    color="#4C72B0", linewidth=2, label="Actual (Test)")
ax.plot(test_dates, arima_pred, color="#DD8452", linewidth=2,
        linestyle="--", label="ARIMA Forecast")
ax.set_title("ARIMA: Actual vs Predicted Monthly Expenses", fontsize=14)
ax.set_xlabel("Month"); ax.set_ylabel("Total Expenses")
ax.legend(); ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "10_arima_forecast.png"), dpi=150)
plt.close()
print("Saved: 10_arima_forecast.png")

# ── plot 2: LSTM forecast ──────────────────────────────────────────────────
lstm_start = split_seq + LOOK_BACK
lstm_test_dates = monthly["Month"].values[lstm_start: lstm_start + len(y_te_actual)]

fig, ax = plt.subplots(figsize=(12, 5))
ax.plot(monthly["Month"], monthly["Total"], color="gray", alpha=0.4,
        linewidth=1, label="Full Series")
ax.plot(lstm_test_dates, y_te_actual, color="#4C72B0", linewidth=2, label="Actual (Test)")
ax.plot(lstm_test_dates, lstm_pred,   color="#55A868", linewidth=2,
        linestyle="--", label="LSTM Forecast")
ax.set_title("LSTM: Actual vs Predicted Monthly Expenses", fontsize=14)
ax.set_xlabel("Month"); ax.set_ylabel("Total Expenses")
ax.legend(); ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "11_lstm_forecast.png"), dpi=150)
plt.close()
print("Saved: 11_lstm_forecast.png")

# ── plot 3: ARIMA vs LSTM bar chart ───────────────────────────────────────
fig, axes = plt.subplots(1, 2, figsize=(10, 5))
for i, metric in enumerate(["RMSE", "MAE"]):
    vals = [forecast_results["ARIMA"][metric], forecast_results["LSTM"][metric]]
    axes[i].bar(["ARIMA", "LSTM"], vals, color=["#DD8452", "#55A868"])
    axes[i].set_title(f"{metric} Comparison", fontsize=13)
    axes[i].set_ylabel(metric)
    for j, v in enumerate(vals):
        axes[i].text(j, v + max(vals)*0.01, f"{v:.1f}", ha="center", fontsize=10)
    axes[i].grid(axis="y", alpha=0.3)
plt.suptitle("ARIMA vs LSTM — Forecasting Metrics", fontsize=14)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "12_arima_vs_lstm.png"), dpi=150)
plt.close()
print("Saved: 12_arima_vs_lstm.png")

# ── plot 4: LSTM training loss ─────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(train_losses, label="Train Loss", color="#4C72B0")
ax.plot(val_losses,   label="Val Loss",   color="#DD8452")
ax.set_title("LSTM Training History", fontsize=14)
ax.set_xlabel("Epoch"); ax.set_ylabel("MSE Loss")
ax.legend(); ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(PLOTS, "13_lstm_training_loss.png"), dpi=150)
plt.close()
print("Saved: 13_lstm_training_loss.png")

improve = (arima_rmse - lstm_rmse) / arima_rmse * 100
print(f"\nLSTM improvement over ARIMA (RMSE): {improve:.1f}%")
print("Forecasting complete. Models saved to:", MODELS)
