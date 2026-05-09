export default function ModelInfo() {
  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
          <div style={{ padding:"4px 12px", background:"rgba(102,126,234,0.12)",
            borderRadius:20, fontSize:12, fontWeight:700, color:"#667eea", letterSpacing:"0.05em" }}>
            DIPLOMA PROJECT
          </div>
          <div style={{ padding:"4px 12px", background:"rgba(67,233,123,0.12)",
            borderRadius:20, fontSize:12, fontWeight:700, color:"#43e97b" }}>
            Astana IT University · 2025
          </div>
        </div>
        <h2 style={{ fontSize:26, fontWeight:700, color:"#1a1f36" }}>ML Model Documentation</h2>
        <p style={{ color:"#94a3b8", marginTop:4, fontSize:14 }}>
          Technical overview of the AI system powering FinO's forecasting and analysis
        </p>
      </div>

      {/* Research goal */}
      <div style={{ ...S.card, marginBottom:20, borderLeft:"4px solid #667eea" }}>
        <h3 style={S.sectionTitle}>Research Objective</h3>
        <p style={{ color:"#475569", fontSize:14, lineHeight:1.8 }}>
          This diploma thesis develops an intelligent fintech application that leverages machine learning
          to aggregate financial data and forecast user expense patterns. The system combines
          <strong> LSTM neural networks</strong> for time-series forecasting with
          <strong> ensemble classification models</strong> to categorize transactions automatically.
        </p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:16 }}>
          {[
            { label:"Task 1", value:"Binary classification: Expense vs Income" },
            { label:"Task 2", value:"Multiclass: Categorize into 10 expense types" },
            { label:"Task 3", value:"Time-series forecasting: 3-month horizon" },
            { label:"Task 4", value:"Real-world dataset comparison & validation" },
          ].map(item => (
            <div key={item.label} style={{ background:"#f8fafc", borderRadius:10, padding:"12px 14px" }}>
              <p style={{ color:"#667eea", fontSize:11, fontWeight:700, marginBottom:4 }}>{item.label}</p>
              <p style={{ color:"#1a1f36", fontSize:13, fontWeight:600 }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* LSTM Architecture */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <h3 style={S.sectionTitle}>LSTM Architecture (Forecasting Model)</h3>
        <p style={{ color:"#94a3b8", fontSize:13, marginBottom:20 }}>
          Long Short-Term Memory network implemented in PyTorch for monthly expense prediction
        </p>

        {/* Visual pipeline */}
        <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:24, overflowX:"auto", paddingBottom:8 }}>
          {[
            { icon:"📅", label:"Input", sub:"6-month window", color:"#667eea" },
            { icon:"⚙️", label:"Normalize", sub:"MinMaxScaler", color:"#764ba2" },
            { icon:"🧠", label:"LSTM Layer 1", sub:"64 hidden units", color:"#f093fb" },
            { icon:"🔄", label:"Dropout 20%", sub:"Regularization", color:"#4facfe" },
            { icon:"🧠", label:"LSTM Layer 2", sub:"64 hidden units", color:"#f093fb" },
            { icon:"📊", label:"Linear", sub:"Output layer", color:"#43e97b" },
            { icon:"📈", label:"Forecast", sub:"Next 3 months", color:"#fee140" },
          ].map((step, i, arr) => (
            <div key={step.label} style={{ display:"flex", alignItems:"center" }}>
              <div style={{ textAlign:"center", minWidth:90 }}>
                <div style={{ width:50, height:50, borderRadius:14, margin:"0 auto 8px",
                  background:`${step.color}18`, border:`2px solid ${step.color}44`,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
                  {step.icon}
                </div>
                <p style={{ fontSize:11, fontWeight:700, color:"#1a1f36" }}>{step.label}</p>
                <p style={{ fontSize:10, color:"#94a3b8", marginTop:2 }}>{step.sub}</p>
              </div>
              {i < arr.length - 1 && (
                <div style={{ width:32, height:2, background:"linear-gradient(90deg,#667eea44,#764ba244)",
                  flexShrink:0, margin:"0 4px", borderRadius:2 }}/>
              )}
            </div>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
          {[
            { label:"Hidden Size",   value:"64 units",        color:"#667eea" },
            { label:"Layers",        value:"2 stacked",       color:"#764ba2" },
            { label:"Look-back",     value:"6 months",        color:"#f093fb" },
            { label:"Dropout",       value:"20%",             color:"#4facfe" },
            { label:"Early Stop",    value:"patience = 15",   color:"#43e97b" },
            { label:"Optimizer",     value:"Adam",            color:"#fee140" },
          ].map(item => (
            <div key={item.label} style={{ background:"#f8fafc", borderRadius:10, padding:"12px 14px",
              borderLeft:`3px solid ${item.color}` }}>
              <p style={{ color:"#94a3b8", fontSize:11, fontWeight:500 }}>{item.label}</p>
              <p style={{ color:"#1a1f36", fontSize:15, fontWeight:700, marginTop:3 }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Classification models */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <h3 style={S.sectionTitle}>Classification Models</h3>
        <p style={{ color:"#94a3b8", fontSize:13, marginBottom:20 }}>
          Four algorithms compared on synthetic and real-world (BudgetWise) datasets
        </p>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:"#f8fafc" }}>
                {["Model","Binary Accuracy","Multiclass (Synthetic)","Multiclass (BudgetWise)","Status"].map(h => (
                  <th key={h} style={{ padding:"12px 16px", textAlign:"left",
                    color:"#94a3b8", fontSize:11, fontWeight:700, letterSpacing:"0.04em",
                    textTransform:"uppercase", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { model:"Logistic Regression", bin:"~90%", multi:"14.8%", real:"34.2%", best:false },
                { model:"K-Nearest Neighbors", bin:"~88%", multi:"13.5%", real:"31.8%", best:false },
                { model:"Random Forest",       bin:"92.4%",multi:"12.9%", real:"39.1%", best:true  },
                { model:"XGBoost",             bin:"91.8%",multi:"13.1%", real:"37.6%", best:false },
              ].map((row, i) => (
                <tr key={row.model} style={{ borderTop:"1px solid #f0f4f8",
                  background: row.best ? "rgba(102,126,234,0.04)" : "transparent" }}>
                  <td style={{ padding:"13px 16px", fontWeight: row.best ? 700 : 500, color:"#1a1f36" }}>
                    {row.model}
                    {row.best && <span style={{ marginLeft:8, background:"#667eea", color:"#fff",
                      fontSize:10, padding:"2px 7px", borderRadius:20, fontWeight:700 }}>BEST</span>}
                  </td>
                  <td style={{ padding:"13px 16px", color:"#43e97b", fontWeight:700 }}>{row.bin}</td>
                  <td style={{ padding:"13px 16px", color:"#94a3b8" }}>{row.multi}</td>
                  <td style={{ padding:"13px 16px", color:"#4facfe", fontWeight:600 }}>{row.real}</td>
                  <td style={{ padding:"13px 16px" }}>
                    <span style={{ background: row.best ? "rgba(67,233,123,0.15)" : "#f1f5f9",
                      color: row.best ? "#43e97b" : "#94a3b8",
                      padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600 }}>
                      {row.best ? "Production" : "Compared"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop:16, background:"#fffbeb", borderRadius:10,
          padding:"12px 16px", border:"1px solid #fde68a" }}>
          <p style={{ color:"#92400e", fontSize:13, lineHeight:1.6 }}>
            <strong>Note on low multiclass accuracy (synthetic data):</strong> The synthetic dataset
            assigns categories randomly — there is no real feature-category correlation. This is
            academically expected. The BudgetWise real-world dataset shows ~3× improvement (39% vs 13%),
            confirming the models work correctly with genuine data.
          </p>
        </div>
      </div>

      {/* Forecasting results */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <h3 style={S.sectionTitle}>Forecasting Results</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <div>
            <h4 style={{ fontSize:14, fontWeight:600, color:"#1a1f36", marginBottom:14 }}>Model Comparison</h4>
            {[
              { model:"ARIMA(2,1,2)", rmse:"5,251", mape:"31.4%", color:"#94a3b8", winner:false },
              { model:"LSTM (PyTorch)", rmse:"4,699", mape:"23.5%", color:"#667eea", winner:true },
            ].map(m => (
              <div key={m.model} style={{ background: m.winner ? "rgba(102,126,234,0.06)" : "#f8fafc",
                borderRadius:12, padding:"14px 16px", marginBottom:10,
                border: m.winner ? "1px solid rgba(102,126,234,0.2)" : "1px solid transparent" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:14, fontWeight:700, color:"#1a1f36" }}>{m.model}</span>
                  {m.winner && <span style={{ background:"#667eea", color:"#fff",
                    fontSize:10, padding:"2px 8px", borderRadius:20, fontWeight:700 }}>WINNER</span>}
                </div>
                <div style={{ display:"flex", gap:20, marginTop:8 }}>
                  <div><p style={{ color:"#94a3b8", fontSize:11 }}>RMSE</p>
                    <p style={{ color:m.color, fontWeight:700 }}>{m.rmse}</p></div>
                  <div><p style={{ color:"#94a3b8", fontSize:11 }}>MAPE</p>
                    <p style={{ color:m.color, fontWeight:700 }}>{m.mape}</p></div>
                </div>
              </div>
            ))}
            <div style={{ background:"rgba(67,233,123,0.1)", borderRadius:10,
              padding:"12px 16px", border:"1px solid rgba(67,233,123,0.3)" }}>
              <p style={{ color:"#065f46", fontSize:13, fontWeight:600 }}>
                ✓ LSTM outperforms ARIMA by 10.5% (RMSE) and 7.9pp (MAPE)
              </p>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize:14, fontWeight:600, color:"#1a1f36", marginBottom:14 }}>How It Works in FinO</h4>
            {[
              { step:"1", text:"User's monthly expense totals are collected from the database" },
              { step:"2", text:"Data is normalized with a per-user MinMaxScaler (0→1 range)" },
              { step:"3", text:"Last 6 months fed into the pre-trained LSTM as input sequence" },
              { step:"4", text:"Model auto-regressively predicts 3 months ahead" },
              { step:"5", text:"Predictions are inverse-transformed to dollar amounts" },
            ].map(s => (
              <div key={s.step} style={{ display:"flex", gap:12, marginBottom:12 }}>
                <div style={{ width:24, height:24, borderRadius:"50%", flexShrink:0,
                  background:"linear-gradient(135deg,#667eea,#764ba2)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  color:"#fff", fontSize:11, fontWeight:800 }}>{s.step}</div>
                <p style={{ color:"#475569", fontSize:13, lineHeight:1.6, paddingTop:3 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Datasets */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <h3 style={S.sectionTitle}>Datasets Used</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          {[
            {
              name:"Synthetic Personal Finance",
              rows:"~50,000",
              source:"Generated",
              icon:"🔬",
              color:"#667eea",
              notes:"Used for model training. Balanced classes, clean features. Categories randomly assigned — no real-world correlation.",
            },
            {
              name:"BudgetWise (Kaggle)",
              rows:"11,756",
              source:"Real-world",
              icon:"🌍",
              color:"#43e97b",
              notes:"Real user transactions. 47 raw categories → cleaned to 10. 3 date formats, currency symbols removed.",
            },
          ].map(d => (
            <div key={d.name} style={{ background:"#f8fafc", borderRadius:12, padding:"18px 20px",
              borderTop:`3px solid ${d.color}` }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                <span style={{ fontSize:24 }}>{d.icon}</span>
                <div>
                  <p style={{ fontSize:14, fontWeight:700, color:"#1a1f36" }}>{d.name}</p>
                  <p style={{ fontSize:12, color:"#94a3b8" }}>{d.rows} records · {d.source}</p>
                </div>
              </div>
              <p style={{ color:"#64748b", fontSize:13, lineHeight:1.6 }}>{d.notes}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Authors */}
      <div style={{ ...S.card, background:"linear-gradient(135deg,#1a1f36,#2d1b69)",
        border:"none", color:"#fff" }}>
        <h3 style={{ fontSize:16, fontWeight:700, color:"#fff", marginBottom:16 }}>Project Info</h3>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
          {[
            { label:"University",  value:"Astana IT University",       icon:"🏛️" },
            { label:"Authors",     value:"Bekzhan & Aidyn",            icon:"👨‍💻" },
            { label:"Year",        value:"2025",                       icon:"📅" },
            { label:"Stack",       value:"FastAPI + React + PyTorch",  icon:"⚙️" },
            { label:"Database",    value:"PostgreSQL 18",              icon:"🗄️" },
            { label:"Version",     value:"1.0.0",                      icon:"🚀" },
          ].map(item => (
            <div key={item.label} style={{ background:"rgba(255,255,255,0.07)",
              borderRadius:10, padding:"14px 16px" }}>
              <p style={{ color:"rgba(255,255,255,0.5)", fontSize:11, marginBottom:4 }}>
                {item.icon} {item.label}
              </p>
              <p style={{ color:"#fff", fontSize:13, fontWeight:700 }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  card:         { background:"#fff", borderRadius:16, padding:"22px 24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
  sectionTitle: { fontSize:16, fontWeight:700, color:"#1a1f36", marginBottom:8 },
};
