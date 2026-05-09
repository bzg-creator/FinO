import { useEffect, useState } from "react";
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from "recharts";
import api from "../api";

interface Monthly  { month: string; total: number; }
interface Forecast { month: string; predicted: number; }

const CUSTOM_TOOLTIP = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#1a1f36", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, padding:"10px 16px" }}>
      <p style={{ color:"#94a3b8", fontSize:12, marginBottom:6 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.name === "actual" ? "#667eea" : "#f093fb", fontWeight:700, fontSize:14, marginBottom:2 }}>
          {p.name === "actual" ? "Actual" : "Predicted"}: ${Number(p.value).toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export default function ForecastPage() {
  const [monthly,  setMonthly]  = useState<Monthly[]>([]);
  const [forecast, setForecast] = useState<Forecast[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/monthly"),
      api.get("/analytics/forecast"),
    ]).then(([m, f]) => {
      setMonthly(m.data);
      setForecast(f.data);
    }).finally(() => setLoading(false));
  }, []);

  const chartData = [
    ...monthly.map(m => ({ month: m.month, actual: m.total, predicted: null })),
    ...forecast.map(f => ({ month: f.month, actual: null, predicted: f.predicted })),
  ];

  const lastActual = monthly.length ? monthly[monthly.length - 1].month : "";

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:400 }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:32, marginBottom:12 }}>⏳</div>
        <p style={{ color:"#94a3b8", fontSize:14 }}>Loading forecast...</p>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontSize:26, fontWeight:700, color:"#1a1f36" }}>Expense Forecast</h2>
        <p style={{ color:"#94a3b8", marginTop:4, fontSize:14 }}>
          LSTM neural network predicts your next 3 months based on spending history
        </p>
      </div>

      {forecast.length > 0 ? (
        <>
          {/* Forecast cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
            {forecast.map((f, i) => (
              <div key={f.month} style={{
                background:"linear-gradient(135deg,#667eea,#764ba2)",
                borderRadius:16, padding:"24px 26px", color:"#fff",
                boxShadow:"0 8px 32px rgba(102,126,234,0.35)",
                position:"relative", overflow:"hidden",
              }}>
                <div style={{
                  position:"absolute", top:-20, right:-20, width:80, height:80,
                  borderRadius:"50%", background:"rgba(255,255,255,0.06)",
                }}/>
                <div style={{
                  position:"absolute", bottom:-30, left:-10, width:100, height:100,
                  borderRadius:"50%", background:"rgba(255,255,255,0.04)",
                }}/>
                <p style={{ fontSize:12, opacity:0.75, fontWeight:500, letterSpacing:"0.05em", textTransform:"uppercase" }}>
                  Month {i + 1} ahead
                </p>
                <p style={{ fontSize:30, fontWeight:800, margin:"8px 0 4px", letterSpacing:"-0.5px" }}>
                  ${f.predicted.toLocaleString(undefined, { maximumFractionDigits:0 })}
                </p>
                <p style={{ fontSize:13, opacity:0.7 }}>{f.month}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div style={S.card}>
            <div style={{ marginBottom:20 }}>
              <h3 style={{ fontSize:15, fontWeight:700, color:"#1a1f36" }}>Historical vs Predicted Expenses</h3>
              <p style={{ color:"#94a3b8", fontSize:12, marginTop:3 }}>
                Blue bars show actual spending · Purple line shows AI predictions
              </p>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <ComposedChart data={chartData}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#667eea" stopOpacity={0.85}/>
                    <stop offset="100%" stopColor="#667eea" stopOpacity={0.4}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="month" tick={{ fontSize:11, fill:"#94a3b8" }} interval={2}/>
                <YAxis tick={{ fontSize:11, fill:"#94a3b8" }}/>
                <Tooltip content={<CUSTOM_TOOLTIP/>}/>
                <Legend formatter={(v: string) => v === "actual" ? "Actual" : "Predicted"}/>
                {lastActual && (
                  <ReferenceLine x={lastActual} stroke="#94a3b8"
                    strokeDasharray="5 4"
                    label={{ value:"Today", position:"top", fontSize:11, fill:"#94a3b8" }}/>
                )}
                <Bar dataKey="actual" fill="url(#barGrad)" radius={[4,4,0,0]} name="actual"/>
                <Line dataKey="predicted" stroke="#f093fb" strokeWidth={2.5}
                  dot={{ r:5, fill:"#f093fb", stroke:"#fff", strokeWidth:2 }}
                  name="predicted" connectNulls={false}/>
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Model info grid */}
          <div style={S.card}>
            <h3 style={{ fontSize:15, fontWeight:700, color:"#1a1f36", marginBottom:20 }}>Model Information</h3>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
              {[
                { label:"Architecture", value:"LSTM (PyTorch)",     icon:"🧠" },
                { label:"RMSE",         value:"4,698.57",           icon:"📉" },
                { label:"MAPE",         value:"23.52%",             icon:"📐" },
                { label:"Horizon",      value:"3 months ahead",     icon:"🔭" },
                { label:"Look-back",    value:"6 months window",    icon:"📅" },
                { label:"vs ARIMA",     value:"10.5% better RMSE",  icon:"🏆" },
              ].map(({ label, value, icon }) => (
                <div key={label} style={{ background:"#f8fafc", borderRadius:12, padding:"16px 18px", display:"flex", alignItems:"flex-start", gap:12 }}>
                  <span style={{ fontSize:20, lineHeight:1 }}>{icon}</span>
                  <div>
                    <p style={{ color:"#94a3b8", fontSize:12, fontWeight:500, marginBottom:4 }}>{label}</p>
                    <p style={{ color:"#1a1f36", fontSize:15, fontWeight:700 }}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div style={S.card}>
          <div style={{ textAlign:"center", padding:"60px 24px" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>📈</div>
            <h3 style={{ fontSize:18, fontWeight:700, color:"#1a1f36", marginBottom:8 }}>
              Not enough data yet
            </h3>
            <p style={{ color:"#94a3b8", fontSize:14, maxWidth:380, margin:"0 auto", lineHeight:1.7 }}>
              The LSTM model needs at least 6 months of transaction data to generate accurate forecasts.
              Keep adding transactions to unlock AI predictions!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  card: {
    background:"#fff", borderRadius:16, padding:"22px 24px",
    boxShadow:"0 2px 12px rgba(0,0,0,0.06)", marginBottom:20,
  },
};
