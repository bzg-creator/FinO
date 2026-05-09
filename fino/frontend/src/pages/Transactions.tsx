import { useEffect, useState, FormEvent } from "react";
import api from "../api";

const CATEGORIES = [
  "Food & Drink","Entertainment","Health & Fitness",
  "Rent","Shopping","Travel","Utilities","Salary","Investment","Other"
];

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Drink":     "#667eea",
  "Entertainment":    "#f093fb",
  "Health & Fitness": "#43e97b",
  "Rent":             "#fa709a",
  "Shopping":         "#4facfe",
  "Travel":           "#fee140",
  "Utilities":        "#a18cd1",
  "Salary":           "#43e97b",
  "Investment":       "#4facfe",
  "Other":            "#94a3b8",
};

interface Tx {
  id: number; date: string; description: string;
  category: string; amount: number; type: string;
}

export default function Transactions() {
  const [txs,      setTxs]      = useState<Tx[]>([]);
  const [filter,   setFilter]   = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({
    date: new Date().toISOString().slice(0,10),
    description: "", category: "Food & Drink", amount: "", type: "Expense"
  });

  const load = () => api.get("/transactions/?limit=200").then(r => setTxs(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.post("/transactions/", {
      ...form, amount: parseFloat(form.amount),
      date: new Date(form.date).toISOString()
    });
    setShowForm(false);
    setForm({ date: new Date().toISOString().slice(0,10), description: "", category: "Food & Drink", amount: "", type: "Expense" });
    load();
  };

  const del = async (id: number) => {
    await api.delete(`/transactions/${id}`);
    load();
  };

  const filtered = txs.filter(t => !filter || t.category === filter);

  const totalIncome  = txs.filter(t => t.type === "Income").reduce((s,t) => s + t.amount, 0);
  const totalExpense = txs.filter(t => t.type === "Expense").reduce((s,t) => s + t.amount, 0);

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontSize:26, fontWeight:700, color:"#1a1f36" }}>Transactions</h2>
          <p style={{ color:"#94a3b8", marginTop:4, fontSize:14 }}>{txs.length} total records</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          style={{
            padding:"11px 22px",
            background: showForm ? "#fff" : "linear-gradient(135deg,#667eea,#764ba2)",
            color: showForm ? "#667eea" : "#fff",
            border: showForm ? "2px solid #667eea" : "none",
            borderRadius:10, cursor:"pointer", fontWeight:700, fontSize:14,
            boxShadow: showForm ? "none" : "0 4px 16px rgba(102,126,234,0.35)",
            transition:"all 0.2s",
          }}
        >
          {showForm ? "✕ Cancel" : "+ Add Transaction"}
        </button>
      </div>

      {/* Summary strip */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, marginBottom:24 }}>
        {[
          { label:"Total Income",  value:`$${totalIncome.toLocaleString(undefined,{maximumFractionDigits:0})}`,  color:"#43e97b", bg:"rgba(67,233,123,0.1)",  icon:"💰" },
          { label:"Total Expenses",value:`$${totalExpense.toLocaleString(undefined,{maximumFractionDigits:0})}`, color:"#fa709a", bg:"rgba(250,112,154,0.1)", icon:"💸" },
          { label:"Net Balance",   value:`$${(totalIncome - totalExpense).toLocaleString(undefined,{maximumFractionDigits:0})}`,
            color: totalIncome >= totalExpense ? "#43e97b" : "#fa709a",
            bg: totalIncome >= totalExpense ? "rgba(67,233,123,0.1)" : "rgba(250,112,154,0.1)", icon:"📊" },
        ].map(s => (
          <div key={s.label} style={{ background:"#fff", borderRadius:14, padding:"18px 22px",
            boxShadow:"0 2px 12px rgba(0,0,0,0.06)", display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:42, height:42, borderRadius:12, background:s.bg,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
              {s.icon}
            </div>
            <div>
              <p style={{ color:"#94a3b8", fontSize:12, fontWeight:500 }}>{s.label}</p>
              <p style={{ fontSize:20, fontWeight:800, color:s.color, marginTop:2 }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Add form */}
      {showForm && (
        <div style={{ background:"#fff", borderRadius:16, padding:"24px 28px",
          boxShadow:"0 4px 24px rgba(102,126,234,0.12)",
          border:"1px solid rgba(102,126,234,0.15)", marginBottom:24 }}>
          <h3 style={{ fontSize:16, fontWeight:700, color:"#1a1f36", marginBottom:20 }}>New Transaction</h3>
          <form onSubmit={submit} style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <div style={S.field}>
              <label style={S.label}>Date</label>
              <input style={S.input} type="date" value={form.date}
                onChange={e => setForm(f=>({...f,date:e.target.value}))} required/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Amount ($)</label>
              <input style={S.input} type="number" min="0.01" step="0.01"
                placeholder="0.00" value={form.amount}
                onChange={e => setForm(f=>({...f,amount:e.target.value}))} required/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Category</label>
              <select style={S.input} value={form.category}
                onChange={e => setForm(f=>({...f,category:e.target.value}))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={S.field}>
              <label style={S.label}>Type</label>
              <select style={S.input} value={form.type}
                onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                <option>Expense</option>
                <option>Income</option>
              </select>
            </div>
            <div style={{ ...S.field, gridColumn:"1/-1" }}>
              <label style={S.label}>Description</label>
              <input style={S.input} placeholder="Optional description..."
                value={form.description}
                onChange={e => setForm(f=>({...f,description:e.target.value}))}/>
            </div>
            <div style={{ gridColumn:"1/-1" }}>
              <button type="submit" style={{
                padding:"12px 28px",
                background:"linear-gradient(135deg,#667eea,#764ba2)",
                color:"#fff", border:"none", borderRadius:10,
                fontWeight:700, fontSize:14, cursor:"pointer",
                boxShadow:"0 4px 14px rgba(102,126,234,0.4)",
              }}>
                Save Transaction
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter row */}
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
        <span style={{ color:"#94a3b8", fontSize:13, fontWeight:500 }}>Filter:</span>
        <select
          style={{ ...S.input, width:200, fontSize:13 }}
          value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        {filter && (
          <button onClick={() => setFilter("")} style={{
            background:"none", border:"none", color:"#94a3b8",
            cursor:"pointer", fontSize:13, textDecoration:"underline",
          }}>Clear</button>
        )}
        <span style={{ marginLeft:"auto", color:"#94a3b8", fontSize:13 }}>
          {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div style={{ background:"#fff", borderRadius:16, padding:"0",
        boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"#f8fafc" }}>
              {["Date","Description","Category","Type","Amount",""].map(h => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx, idx) => (
              <tr key={tx.id} style={{
                borderTop: idx === 0 ? "1px solid #f0f4f8" : "1px solid #f0f4f8",
                transition:"background 0.15s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "#fafbff"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={S.td}>{tx.date.slice(0,10)}</td>
                <td style={{ ...S.td, color:"#475569" }}>{tx.description || <span style={{ color:"#cbd5e1" }}>—</span>}</td>
                <td style={S.td}>
                  <span style={{
                    background: `${CATEGORY_COLORS[tx.category] ?? "#94a3b8"}18`,
                    color: CATEGORY_COLORS[tx.category] ?? "#94a3b8",
                    padding:"4px 11px", borderRadius:20, fontSize:12, fontWeight:600,
                    whiteSpace:"nowrap",
                  }}>{tx.category}</span>
                </td>
                <td style={S.td}>
                  <span style={{
                    color: tx.type === "Income" ? "#43e97b" : "#fa709a",
                    fontWeight:700, fontSize:13,
                  }}>{tx.type === "Income" ? "▲" : "▼"} {tx.type}</span>
                </td>
                <td style={{ ...S.td, fontWeight:700, fontSize:15,
                  color: tx.type === "Income" ? "#43e97b" : "#1a1f36" }}>
                  {tx.type === "Income" ? "+" : "-"}${tx.amount.toFixed(2)}
                </td>
                <td style={{ ...S.td, textAlign:"right" }}>
                  <button onClick={() => del(tx.id)} style={{
                    background:"none", border:"1px solid #fee2e2", color:"#dc2626",
                    cursor:"pointer", fontSize:13, borderRadius:8,
                    padding:"4px 10px", fontWeight:600, transition:"all 0.15s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background="#dc2626"; e.currentTarget.style.color="#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="#dc2626"; }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign:"center", padding:"48px 24px", color:"#94a3b8", fontSize:14 }}>
                  {txs.length === 0
                    ? "No transactions yet. Add your first one above!"
                    : "No transactions match the selected filter."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  field: { display:"flex", flexDirection:"column", gap:5 },
  label: { fontSize:13, fontWeight:600, color:"#374151" },
  input: { padding:"11px 14px", borderRadius:10, border:"1px solid #e5e7eb", fontSize:14, background:"#f9fafb", outline:"none" },
  th:    { textAlign:"left", padding:"14px 16px", color:"#94a3b8", fontSize:12, fontWeight:600, letterSpacing:"0.04em", textTransform:"uppercase" },
  td:    { padding:"14px 16px", fontSize:14, color:"#1a1f36" },
};
