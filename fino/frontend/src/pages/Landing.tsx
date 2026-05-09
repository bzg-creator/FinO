import { useNavigate } from "react-router-dom";

const features = [
  { icon: "📊", title: "Smart Dashboard",      desc: "Visualize your spending patterns with interactive charts and real-time analytics." },
  { icon: "🤖", title: "AI Forecasting",       desc: "LSTM neural network predicts your next 3 months of expenses with high accuracy." },
  { icon: "💳", title: "Transaction Tracking", desc: "Log and categorize every transaction. Filter, search, and manage with ease." },
  { icon: "📈", title: "Category Insights",    desc: "Understand where your money goes with automatic expense categorization." },
  { icon: "🔒", title: "Secure & Private",     desc: "JWT authentication keeps your financial data safe and private." },
  { icon: "⚡", title: "Real-time Updates",    desc: "Instant sync between your transactions and analytics dashboard." },
];

const stats = [
  { value: "92%",  label: "Classification Accuracy" },
  { value: "LSTM", label: "Forecasting Model" },
  { value: "10+",  label: "Expense Categories" },
  { value: "3mo",  label: "Forecast Horizon" },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#0a0e1a", color: "#fff", overflowX: "hidden" }}>

      {/* Navbar */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 80px", position: "sticky", top: 0, zIndex: 100,
        background: "rgba(10,14,26,0.95)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)"
      }}>
        <div style={{ fontSize: 22, fontWeight: 800, background: "linear-gradient(135deg,#667eea,#764ba2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          💰 FinO
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => navigate("/login")} style={navBtn(false)}>Sign In</button>
          <button onClick={() => navigate("/register")} style={navBtn(true)}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "100px 40px 80px", position: "relative" }}>
        {/* Glow */}
        <div style={{
          position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
          width: 600, height: 600, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%)",
          pointerEvents: "none"
        }}/>

        <div style={{
          display: "inline-block", padding: "6px 18px", borderRadius: 20,
          background: "rgba(102,126,234,0.15)", border: "1px solid rgba(102,126,234,0.3)",
          color: "#a78bfa", fontSize: 13, fontWeight: 600, marginBottom: 28
        }}>
          🎓 Diploma Project — Astana IT University
        </div>

        <h1 style={{
          fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 800, lineHeight: 1.1,
          marginBottom: 24, maxWidth: 800, margin: "0 auto 24px"
        }}>
          Manage Your Finances<br/>
          <span style={{ background: "linear-gradient(135deg,#667eea,#764ba2,#f093fb)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            with AI Intelligence
          </span>
        </h1>

        <p style={{ fontSize: 18, color: "#94a3b8", maxWidth: 560, margin: "0 auto 48px", lineHeight: 1.7 }}>
          FinO is an intelligent personal finance application that tracks your expenses,
          categorizes transactions, and predicts future spending using machine learning.
        </p>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => navigate("/register")} style={{
            padding: "16px 40px", background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff", border: "none", borderRadius: 12, fontSize: 16,
            fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 32px rgba(102,126,234,0.4)",
            transition: "transform 0.2s, box-shadow 0.2s"
          }}
            onMouseEnter={e => { (e.target as HTMLElement).style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.transform = "translateY(0)"; }}
          >
            Start for Free →
          </button>
          <button onClick={() => navigate("/login")} style={{
            padding: "16px 40px", background: "transparent",
            color: "#94a3b8", border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: "pointer",
            transition: "border-color 0.2s, color 0.2s"
          }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = "#667eea"; (e.target as HTMLElement).style.color = "#fff"; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)"; (e.target as HTMLElement).style.color = "#94a3b8"; }}
          >
            Sign In
          </button>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "40px 80px", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 32, maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          {stats.map(s => (
            <div key={s.label}>
              <div style={{ fontSize: 36, fontWeight: 800, background: "linear-gradient(135deg,#667eea,#f093fb)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {s.value}
              </div>
              <div style={{ color: "#64748b", fontSize: 13, marginTop: 6 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 80px", maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: 36, fontWeight: 700, marginBottom: 56 }}>
          Everything you need to{" "}
          <span style={{ background: "linear-gradient(135deg,#667eea,#764ba2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            control your finances
          </span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
          {features.map(f => (
            <div key={f.title} style={{
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 16, padding: "28px 24px", transition: "border-color 0.2s, transform 0.2s",
              cursor: "default"
            }}
              onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = "rgba(102,126,234,0.4)"; el.style.transform = "translateY(-4px)"; }}
              onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = "rgba(255,255,255,0.08)"; el.style.transform = "translateY(0)"; }}
            >
              <div style={{ fontSize: 32, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: "center", padding: "80px 40px", background: "rgba(102,126,234,0.06)", borderTop: "1px solid rgba(102,126,234,0.15)" }}>
        <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>Ready to take control?</h2>
        <p style={{ color: "#64748b", marginBottom: 40, fontSize: 16 }}>Join and start tracking your finances intelligently today.</p>
        <button onClick={() => navigate("/register")} style={{
          padding: "16px 48px", background: "linear-gradient(135deg,#667eea,#764ba2)",
          color: "#fff", border: "none", borderRadius: 12, fontSize: 16,
          fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 32px rgba(102,126,234,0.4)"
        }}>
          Create Free Account
        </button>
      </section>

      {/* Footer */}
      <footer style={{ textAlign: "center", padding: "32px", color: "#334155", fontSize: 13, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        FinO © 2025 · Astana IT University · Bekzhan & Aidyn
      </footer>
    </div>
  );
}

function navBtn(primary: boolean): React.CSSProperties {
  return {
    padding: "9px 22px", borderRadius: 8, fontSize: 14, fontWeight: 600,
    cursor: "pointer", transition: "all 0.2s",
    background: primary ? "linear-gradient(135deg,#667eea,#764ba2)" : "transparent",
    color: primary ? "#fff" : "#94a3b8",
    border: primary ? "none" : "1px solid rgba(255,255,255,0.15)",
  };
}
