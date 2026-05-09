import { useEffect, useState, useRef } from "react";
import api from "../api";

const CATEGORIES = [
  "Food & Drink","Entertainment","Health & Fitness",
  "Rent","Shopping","Travel","Utilities","Other"
];

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Drink":"#667eea","Entertainment":"#f093fb","Health & Fitness":"#43e97b",
  "Rent":"#fa709a","Shopping":"#4facfe","Travel":"#fee140","Utilities":"#a18cd1","Other":"#94a3b8",
};

const TREND_ICON: Record<string, string> = { up:"↑", down:"↓", stable:"→" };
const TREND_COLOR: Record<string, string> = { up:"#fa709a", down:"#43e97b", stable:"#94a3b8" };

interface CategoryInsight {
  category: string; total: number; avg_monthly: number;
  trend: string; pct_of_expenses: number;
}
interface Insights {
  top_category: string; top_amount: number; savings_rate: number;
  monthly_avg_expense: number; monthly_avg_income: number;
  insights: CategoryInsight[]; tips: string[];
}
interface Goal { id: number; category: string; monthly_limit: number; }
interface MonthlyData { month: string; total: number; }
interface ChatMessage { role: "user" | "ai"; text: string; }
interface CurrentMonth { month: string; spending: Record<string, number>; }

export default function Advisor() {
  const [insights,     setInsights]     = useState<Insights | null>(null);
  const [goals,        setGoals]        = useState<Goal[]>([]);
  const [monthly,      setMonthly]      = useState<MonthlyData[]>([]);
  const [currentMonth, setCurrentMonth] = useState<CurrentMonth | null>(null);
  const [newCat,       setNewCat]       = useState(CATEGORIES[0]);
  const [newLimit,     setNewLimit]     = useState("");
  const [loading,      setLoading]      = useState(true);
  const [savingGoal,   setSavingGoal]   = useState(false);
  const [messages,     setMessages]     = useState<ChatMessage[]>([]);
  const [question,     setQuestion]     = useState("");
  const [aiLoading,    setAiLoading]    = useState(false);
  const [aiReady,      setAiReady]      = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [ins, g, m, cm] = await Promise.all([
        api.get("/goals/insights"),
        api.get("/goals/"),
        api.get("/analytics/monthly"),
        api.get("/goals/current-month"),
      ]);
      setInsights(ins.data);
      setGoals(g.data);
      setMonthly(m.data);
      setCurrentMonth(cm.data);
    } finally { setLoading(false); }
  };

  const runAiAnalysis = async (q?: string) => {
    setAiLoading(true);
    if (q) setMessages(m => [...m, { role:"user", text: q }]);
    try {
      const res = await api.post("/ai/chat", { question: q ?? null });
      setMessages(m => [...m, { role:"ai", text: res.data.answer }]);
      setAiReady(true);
    } catch (e: any) {
      const msg = e.response?.data?.detail ?? "AI service unavailable";
      setMessages(m => [...m, { role:"ai", text: `⚠️ ${msg}` }]);
    } finally {
      setAiLoading(false);
      setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior:"smooth" }), 100);
    }
  };

  const sendQuestion = () => {
    if (!question.trim() || aiLoading) return;
    const q = question.trim();
    setQuestion("");
    runAiAnalysis(q);
  };

  useEffect(() => { load(); }, []);

  const addGoal = async () => {
    if (!newLimit || parseFloat(newLimit) <= 0) return;
    setSavingGoal(true);
    await api.post("/goals/", { category: newCat, monthly_limit: parseFloat(newLimit) });
    setNewLimit("");
    await load();
    setSavingGoal(false);
  };

  const deleteGoal = async (id: number) => {
    await api.delete(`/goals/${id}`);
    setGoals(g => g.filter(x => x.id !== id));
  };

  const latestMonth = currentMonth?.month ?? "";

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:400 }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:40, marginBottom:12 }}>🤖</div>
        <p style={{ color:"#94a3b8", fontSize:14 }}>Analyzing your finances...</p>
      </div>
    </div>
  );

  if (!insights) return null;

  const savingsColor = insights.savings_rate >= 20 ? "#43e97b" : insights.savings_rate >= 10 ? "#fee140" : "#fa709a";

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontSize:26, fontWeight:700, color:"#1a1f36" }}>AI Financial Advisor</h2>
        <p style={{ color:"#94a3b8", marginTop:4, fontSize:14 }}>
          Personalized analysis and savings recommendations based on your spending
        </p>
      </div>

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        <div style={S.statCard}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <p style={S.statLabel}>Monthly Avg Expense</p>
            <span style={{ fontSize:20 }}>💸</span>
          </div>
          <p style={{ ...S.statValue, color:"#fa709a" }}>
            ${insights.monthly_avg_expense.toLocaleString(undefined,{maximumFractionDigits:0})}
          </p>
          <p style={S.statSub}>per month average</p>
        </div>
        <div style={S.statCard}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <p style={S.statLabel}>Monthly Avg Income</p>
            <span style={{ fontSize:20 }}>💰</span>
          </div>
          <p style={{ ...S.statValue, color:"#43e97b" }}>
            ${insights.monthly_avg_income.toLocaleString(undefined,{maximumFractionDigits:0})}
          </p>
          <p style={S.statSub}>per month average</p>
        </div>
        <div style={S.statCard}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <p style={S.statLabel}>Savings Rate</p>
            <span style={{ fontSize:20 }}>📈</span>
          </div>
          <p style={{ ...S.statValue, color: savingsColor }}>
            {insights.savings_rate.toFixed(1)}%
          </p>
          <p style={S.statSub}>
            {insights.savings_rate >= 20 ? "Excellent! Above 20% target" :
             insights.savings_rate >= 10 ? "Good, aim for 20%" : "Below 10% — needs attention"}
          </p>
        </div>
      </div>

      {/* Key stats strip */}
      <div style={{ ...S.card, marginBottom:24, background:"linear-gradient(135deg,#1a1f36,#2d1b69)", border:"none" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
          <span style={{ fontSize:20 }}>📊</span>
          <h3 style={{ fontSize:15, fontWeight:700, color:"#fff" }}>Financial Health Summary</h3>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
          {[
            { label:"Top Expense",    value:insights.top_category,                       sub:`$${insights.top_amount.toLocaleString(undefined,{maximumFractionDigits:0})} total` },
            { label:"Net Saved",      value:`$${(insights.monthly_avg_income - insights.monthly_avg_expense).toFixed(0)}/mo`, sub:"income minus expenses" },
            { label:"Latest Month",   value:latestMonth || "—",                          sub:"tracked period" },
          ].map(item => (
            <div key={item.label} style={{ background:"rgba(255,255,255,0.07)", borderRadius:10, padding:"12px 14px" }}>
              <p style={{ color:"rgba(255,255,255,0.5)", fontSize:11, marginBottom:4 }}>{item.label}</p>
              <p style={{ color:"#fff", fontSize:15, fontWeight:700 }}>{item.value}</p>
              <p style={{ color:"rgba(255,255,255,0.4)", fontSize:11, marginTop:2 }}>{item.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category breakdown */}
      <div style={{ ...S.card, marginBottom:24 }}>
        <h3 style={{ fontSize:16, fontWeight:700, color:"#1a1f36", marginBottom:4 }}>Spending by Category</h3>
        <p style={{ color:"#94a3b8", fontSize:12, marginBottom:20 }}>
          Where your money goes — with trend analysis
        </p>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {insights.insights.map(item => {
            const color = CATEGORY_COLORS[item.category] ?? "#94a3b8";
            return (
              <div key={item.category}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:10, height:10, borderRadius:"50%", background:color, flexShrink:0 }}/>
                    <span style={{ fontSize:14, fontWeight:600, color:"#1a1f36" }}>{item.category}</span>
                    <span style={{ fontSize:12, fontWeight:700, color: TREND_COLOR[item.trend] }}>
                      {TREND_ICON[item.trend]} {item.trend}
                    </span>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <span style={{ fontSize:14, fontWeight:700, color:"#1a1f36" }}>
                      ${item.total.toLocaleString(undefined,{maximumFractionDigits:0})}
                    </span>
                    <span style={{ color:"#94a3b8", fontSize:12, marginLeft:6 }}>
                      ({item.pct_of_expenses}%)
                    </span>
                  </div>
                </div>
                <div style={{ height:8, background:"#f1f5f9", borderRadius:99 }}>
                  <div style={{
                    height:"100%", borderRadius:99,
                    width:`${Math.min(item.pct_of_expenses, 100)}%`,
                    background:`linear-gradient(90deg,${color}88,${color})`,
                    transition:"width 0.6s ease",
                  }}/>
                </div>
                <p style={{ color:"#94a3b8", fontSize:11, marginTop:3 }}>
                  avg ${item.avg_monthly.toFixed(0)}/month
                </p>
              </div>
            );
          })}
          {insights.insights.length === 0 && (
            <p style={{ color:"#94a3b8", textAlign:"center", padding:24 }}>
              No expense data yet. Add transactions to see analysis.
            </p>
          )}
        </div>
      </div>

      {/* AI Chat */}
      <div style={{ ...S.card, marginBottom:24 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
          <div style={{ width:36, height:36, borderRadius:10,
            background:"linear-gradient(135deg,#1a1f36,#764ba2)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🦙</div>
          <div>
            <h3 style={{ fontSize:16, fontWeight:700, color:"#1a1f36" }}>
              Llama 3 AI Analysis
            </h3>
            <p style={{ color:"#94a3b8", fontSize:12 }}>
              Powered by Groq · llama-3.3-70b-versatile
            </p>
          </div>
          <div style={{ marginLeft:"auto", padding:"4px 10px",
            background:"rgba(67,233,123,0.1)", border:"1px solid rgba(67,233,123,0.3)",
            borderRadius:20, fontSize:11, fontWeight:700, color:"#43e97b" }}>
            LIVE AI
          </div>
        </div>

        {/* Chat messages */}
        {messages.length > 0 && (
          <div style={{ maxHeight:400, overflowY:"auto", marginBottom:16,
            display:"flex", flexDirection:"column", gap:12 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display:"flex", gap:10,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems:"flex-start",
              }}>
                <div style={{
                  width:32, height:32, borderRadius:"50%", flexShrink:0,
                  background: msg.role === "ai"
                    ? "linear-gradient(135deg,#1a1f36,#764ba2)"
                    : "linear-gradient(135deg,#667eea,#764ba2)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:14,
                }}>
                  {msg.role === "ai" ? "🦙" : "👤"}
                </div>
                <div style={{
                  background: msg.role === "ai" ? "#f8fafc" : "linear-gradient(135deg,#667eea,#764ba2)",
                  color: msg.role === "ai" ? "#1a1f36" : "#fff",
                  borderRadius: msg.role === "ai" ? "4px 14px 14px 14px" : "14px 4px 14px 14px",
                  padding:"12px 16px", fontSize:13, lineHeight:1.7,
                  maxWidth:"80%", whiteSpace:"pre-wrap",
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                <div style={{ width:32, height:32, borderRadius:"50%",
                  background:"linear-gradient(135deg,#1a1f36,#764ba2)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>🦙</div>
                <div style={{ background:"#f8fafc", borderRadius:"4px 14px 14px 14px",
                  padding:"14px 18px", display:"flex", gap:6, alignItems:"center" }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width:7, height:7, borderRadius:"50%",
                      background:"#94a3b8", animation:"pulse 1.2s infinite",
                      animationDelay:`${i*0.2}s` }}/>
                  ))}
                </div>
              </div>
            )}
            <div ref={chatBottomRef}/>
          </div>
        )}

        {/* Buttons / input */}
        {!aiReady && messages.length === 0 && (
          <button
            onClick={() => runAiAnalysis()}
            disabled={aiLoading}
            style={{
              width:"100%", padding:"14px",
              background:"linear-gradient(135deg,#1a1f36,#764ba2)",
              color:"#fff", border:"none", borderRadius:12,
              fontWeight:700, fontSize:14, cursor:"pointer",
              boxShadow:"0 4px 20px rgba(118,75,162,0.3)",
              opacity: aiLoading ? 0.7 : 1, transition:"opacity 0.2s",
            }}
          >
            {aiLoading ? "🦙 Analyzing your finances..." : "🤖 Analyze My Finances with AI"}
          </button>
        )}

        {(aiReady || messages.length > 0) && (
          <div style={{ display:"flex", gap:10, marginTop:4 }}>
            <input
              style={{ flex:1, padding:"12px 16px", borderRadius:10,
                border:"1px solid #e5e7eb", fontSize:14, background:"#f9fafb", outline:"none" }}
              placeholder="Ask anything... e.g. 'How can I save more on food?'"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendQuestion()}
              disabled={aiLoading}
            />
            <button
              onClick={sendQuestion}
              disabled={aiLoading || !question.trim()}
              style={{
                padding:"12px 20px",
                background:"linear-gradient(135deg,#667eea,#764ba2)",
                color:"#fff", border:"none", borderRadius:10,
                fontWeight:700, fontSize:14, cursor:"pointer",
                opacity: (aiLoading || !question.trim()) ? 0.5 : 1,
                transition:"opacity 0.2s",
              }}
            >
              Send
            </button>
          </div>
        )}
      </div>

      {/* Goals section */}
      <div style={S.card}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
          <div>
            <h3 style={{ fontSize:16, fontWeight:700, color:"#1a1f36" }}>Monthly Budget Goals</h3>
            <p style={{ color:"#94a3b8", fontSize:12, marginTop:2 }}>
              Set spending limits per category to stay on track
            </p>
          </div>
        </div>

        {/* Add goal form */}
        <div style={{ background:"#f8fafc", borderRadius:12, padding:"16px 18px", marginBottom:20,
          border:"1px dashed #cbd5e1" }}>
          <p style={{ fontSize:13, fontWeight:600, color:"#475569", marginBottom:12 }}>Set a new goal</p>
          <div style={{ display:"flex", gap:12, alignItems:"flex-end", flexWrap:"wrap" }}>
            <div style={{ display:"flex", flexDirection:"column", gap:5, flex:1, minWidth:160 }}>
              <label style={S.label}>Category</label>
              <select style={S.input} value={newCat} onChange={e => setNewCat(e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:5, flex:1, minWidth:140 }}>
              <label style={S.label}>Monthly limit ($)</label>
              <input style={S.input} type="number" min="1" placeholder="e.g. 200"
                value={newLimit} onChange={e => setNewLimit(e.target.value)}/>
            </div>
            <button onClick={addGoal} disabled={savingGoal} style={{
              padding:"11px 22px",
              background:"linear-gradient(135deg,#667eea,#764ba2)",
              color:"#fff", border:"none", borderRadius:10,
              fontWeight:700, fontSize:14, cursor:"pointer",
              boxShadow:"0 4px 14px rgba(102,126,234,0.35)",
              opacity: savingGoal ? 0.7 : 1,
              whiteSpace:"nowrap",
            }}>
              {savingGoal ? "Saving..." : "+ Set Goal"}
            </button>
          </div>
        </div>

        {/* Goals list with progress */}
        {goals.length > 0 && latestMonth && (
          <p style={{ color:"#94a3b8", fontSize:12, marginBottom:12 }}>
            Showing spending for <strong style={{ color:"#667eea" }}>{latestMonth}</strong>
          </p>
        )}
        {goals.length > 0 ? (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {goals.map(goal => {
              const color = CATEGORY_COLORS[goal.category] ?? "#94a3b8";
              const spent = currentMonth?.spending?.[goal.category] ?? 0;
              const pct   = Math.min((spent / goal.monthly_limit) * 100, 100);
              const over  = spent > goal.monthly_limit;
              const barColor = over ? "#fa709a" : pct > 75 ? "#fee140" : "#43e97b";
              return (
                <div key={goal.id} style={{ background:"#f8fafc", borderRadius:12, padding:"16px 18px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", background:color }}/>
                      <span style={{ fontSize:14, fontWeight:700, color:"#1a1f36" }}>{goal.category}</span>
                      {over && (
                        <span style={{ background:"#fff5f5", color:"#dc2626", fontSize:11,
                          fontWeight:700, padding:"2px 8px", borderRadius:20, border:"1px solid #fecaca" }}>
                          Over budget!
                        </span>
                      )}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <span style={{ fontSize:13, color:"#94a3b8" }}>
                        ${spent.toFixed(0)} spent / <strong style={{ color:"#1a1f36" }}>${goal.monthly_limit.toLocaleString()} limit</strong>
                      </span>
                      <button onClick={() => deleteGoal(goal.id)} style={{
                        background:"none", border:"none", color:"#94a3b8",
                        cursor:"pointer", fontSize:16, lineHeight:1, padding:0,
                      }}>×</button>
                    </div>
                  </div>
                  <div style={{ height:8, background:"#e2e8f0", borderRadius:99 }}>
                    <div style={{
                      height:"100%", borderRadius:99, width:`${pct}%`,
                      background: barColor, transition:"width 0.6s ease",
                    }}/>
                  </div>
                  <p style={{ color:"#94a3b8", fontSize:11, marginTop:4 }}>
                    {over
                      ? `${(spent - goal.monthly_limit).toFixed(0)}$ over your monthly limit`
                      : `${(goal.monthly_limit - spent).toFixed(0)}$ remaining in budget`}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign:"center", padding:"28px 0", color:"#94a3b8", fontSize:14 }}>
            No goals set yet. Set a monthly limit above to start tracking.
          </div>
        )}
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  card:      { background:"#fff", borderRadius:16, padding:"22px 24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
  statCard:  { background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
  statLabel: { color:"#94a3b8", fontSize:12, fontWeight:500 },
  statValue: { fontSize:26, fontWeight:800, margin:"8px 0 4px" },
  statSub:   { color:"#94a3b8", fontSize:11 },
  label:     { fontSize:13, fontWeight:600, color:"#374151" },
  input:     { padding:"10px 14px", borderRadius:10, border:"1px solid #e5e7eb", fontSize:14, background:"#fff" },
};
