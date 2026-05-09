import { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import api from "../api";

const COLORS = ["#667eea","#764ba2","#f093fb","#4facfe","#43e97b","#fa709a","#fee140","#a18cd1"];

const CUSTOM_TOOLTIP = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#1a1f36", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, padding:"10px 16px" }}>
      <p style={{ color:"#94a3b8", fontSize:12, marginBottom:4 }}>{label}</p>
      <p style={{ color:"#fff", fontWeight:700, fontSize:15 }}>${Number(payload[0].value).toLocaleString()}</p>
    </div>
  );
};

export default function Dashboard() {
  const [monthly, setMonthly] = useState<any[]>([]);
  const [bycat,   setBycat]   = useState<any[]>([]);
  const [stats,   setStats]   = useState({ total:0, avg:0, count:0, income:0 });
  const [user,    setUser]    = useState<any>(null);

  useEffect(() => {
    api.get("/auth/me").then(r => setUser(r.data)).catch(()=>{});
    api.get("/analytics/monthly").then(r => setMonthly(r.data));
    api.get("/analytics/by-category").then(r => setBycat(r.data));
    api.get("/transactions/?limit=500").then(r => {
      const txs = r.data;
      const exp = txs.filter((t:any) => t.type === "Expense");
      const inc = txs.filter((t:any) => t.type === "Income");
      const total = exp.reduce((s:number,t:any)=>s+t.amount,0);
      const income = inc.reduce((s:number,t:any)=>s+t.amount,0);
      setStats({ total, avg: exp.length ? total/exp.length : 0, count:txs.length, income });
    });
  }, []);

  const statCards = [
    { label:"Total Expenses",  value:`$${stats.total.toLocaleString(undefined,{maximumFractionDigits:0})}`, icon:"💸", color:"#667eea", bg:"rgba(102,126,234,0.1)" },
    { label:"Total Income",    value:`$${stats.income.toLocaleString(undefined,{maximumFractionDigits:0})}`, icon:"💰", color:"#43e97b", bg:"rgba(67,233,123,0.1)" },
    { label:"Avg Transaction", value:`$${stats.avg.toFixed(0)}`, icon:"📊", color:"#f093fb", bg:"rgba(240,147,251,0.1)" },
    { label:"Transactions",    value:`${stats.count}`, icon:"💳", color:"#4facfe", bg:"rgba(79,172,254,0.1)" },
  ];

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontSize:26, fontWeight:700, color:"#1a1f36" }}>
          Welcome back{user ? `, ${user.username}` : ""} 👋
        </h2>
        <p style={{ color:"#94a3b8", marginTop:4, fontSize:14 }}>Here's your financial overview</p>
      </div>

      {/* Stat cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background:"#fff", borderRadius:14, padding:"20px 22px",
            boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
            border:`1px solid rgba(0,0,0,0.04)`,
            transition:"transform 0.2s, box-shadow 0.2s"
          }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,0.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,0.06)"; }}
          >
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <p style={{ color:"#94a3b8", fontSize:12, fontWeight:500 }}>{s.label}</p>
              <div style={{ width:34, height:34, borderRadius:10, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{s.icon}</div>
            </div>
            <p style={{ fontSize:26, fontWeight:800, color:"#1a1f36", marginTop:10 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Monthly area chart */}
      <div style={S.chart}>
        <div style={S.chartHeader}>
          <div>
            <h3 style={S.chartTitle}>Monthly Expenses</h3>
            <p style={S.chartSub}>Spending trend over time</p>
          </div>
        </div>
        {monthly.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#667eea" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#667eea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:"#94a3b8" }} interval={2}/>
              <YAxis tick={{ fontSize:11, fill:"#94a3b8" }}/>
              <Tooltip content={<CUSTOM_TOOLTIP/>}/>
              <Area type="monotone" dataKey="total" stroke="#667eea" strokeWidth={2.5}
                fill="url(#areaGrad)" dot={false} activeDot={{ r:5, fill:"#667eea" }}/>
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={S.empty}>No transaction data yet. Add your first transaction!</div>
        )}
      </div>

      {/* Bottom row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Bar chart */}
        <div style={S.chart}>
          <h3 style={S.chartTitle}>Spending by Category</h3>
          <p style={{ ...S.chartSub, marginBottom:16 }}>Top expense categories</p>
          {bycat.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={bycat} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize:10, fill:"#94a3b8" }}/>
                <YAxis dataKey="category" type="category" tick={{ fontSize:10, fill:"#94a3b8" }} width={100}/>
                <Tooltip content={<CUSTOM_TOOLTIP/>}/>
                <Bar dataKey="total" radius={[0,6,6,0]}>
                  {bycat.map((_:any,i:number) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={S.empty}>No data yet</div>}
        </div>

        {/* Pie chart */}
        <div style={S.chart}>
          <h3 style={S.chartTitle}>Category Distribution</h3>
          <p style={{ ...S.chartSub, marginBottom:16 }}>Breakdown of expense types</p>
          {bycat.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={bycat} dataKey="total" nameKey="category"
                  cx="50%" cy="50%" outerRadius={85} innerRadius={40}
                  paddingAngle={3}>
                  {bycat.map((_:any,i:number) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={(v:number) => [`$${v.toLocaleString()}`,""]}/>
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={S.empty}>No data yet</div>}
        </div>
      </div>
    </div>
  );
}

const S: Record<string,React.CSSProperties> = {
  chart:       { background:"#fff", borderRadius:16, padding:"22px 24px", marginBottom:20,
                 boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
  chartHeader: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 },
  chartTitle:  { fontSize:15, fontWeight:700, color:"#1a1f36" },
  chartSub:    { color:"#94a3b8", fontSize:12, marginTop:3 },
  empty:       { height:200, display:"flex", alignItems:"center", justifyContent:"center",
                 color:"#94a3b8", fontSize:14 },
};
