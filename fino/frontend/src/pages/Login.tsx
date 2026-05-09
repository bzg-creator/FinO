import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const form = new FormData();
      form.append("username", username);
      form.append("password", password);
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.access_token);
      navigate("/app");
    } catch {
      setError("Invalid username or password");
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.left}>
        <div style={S.brand} onClick={() => navigate("/")}>💰 FinO</div>
        <h1 style={S.heroText}>Welcome back to your financial hub</h1>
        <p style={S.heroSub}>Track expenses, forecast spending, and achieve your financial goals.</p>
        <div style={{ display:"flex", flexDirection:"column", gap:16, marginTop:40 }}>
          {["📊 AI-powered expense forecasting","💳 Smart transaction categorization","📈 Real-time spending analytics"].map(t => (
            <div key={t} style={{ display:"flex", alignItems:"center", gap:12, color:"rgba(255,255,255,0.8)", fontSize:15 }}>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={S.right}>
        <div style={S.card}>
          <h2 style={S.title}>Sign in</h2>
          <p style={S.subtitle}>Enter your credentials to continue</p>

          <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div style={S.field}>
              <label style={S.label}>Username</label>
              <input style={S.input} placeholder="your_username"
                value={username} onChange={e => setUsername(e.target.value)} required/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Password</label>
              <input style={S.input} type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required/>
            </div>

            {error && (
              <div style={{ background:"#fff5f5", border:"1px solid #fed7d7", borderRadius:8, padding:"10px 14px", color:"#c53030", fontSize:13 }}>
                ⚠️ {error}
              </div>
            )}

            <button style={{ ...S.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <p style={{ textAlign:"center", color:"#94a3b8", marginTop:24, fontSize:14 }}>
            No account?{" "}
            <Link to="/register" style={{ color:"#667eea", fontWeight:600 }}>Create one free</Link>
          </p>
          <p style={{ textAlign:"center", marginTop:8 }}>
            <Link to="/" style={{ color:"#64748b", fontSize:13 }}>← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  page:     { display:"flex", minHeight:"100vh" },
  left:     { flex:1, background:"linear-gradient(135deg,#1a1f36 0%,#2d1b69 50%,#1a1f36 100%)",
              padding:"60px 80px", display:"flex", flexDirection:"column", justifyContent:"center" },
  brand:    { fontSize:24, fontWeight:800, color:"#a78bfa", marginBottom:48, cursor:"pointer",
              width:"fit-content" },
  heroText: { fontSize:36, fontWeight:700, color:"#fff", lineHeight:1.3, marginBottom:16, maxWidth:400 },
  heroSub:  { color:"rgba(255,255,255,0.55)", fontSize:16, lineHeight:1.7, maxWidth:380 },
  right:    { width:480, background:"#f8faff", display:"flex", alignItems:"center", justifyContent:"center", padding:40 },
  card:     { background:"#fff", borderRadius:20, padding:40, width:"100%",
              boxShadow:"0 8px 40px rgba(0,0,0,0.08)" },
  title:    { fontSize:26, fontWeight:700, color:"#1a1f36", marginBottom:6 },
  subtitle: { color:"#94a3b8", marginBottom:28, fontSize:14 },
  field:    { display:"flex", flexDirection:"column", gap:6 },
  label:    { fontSize:13, fontWeight:600, color:"#374151" },
  input:    { padding:"12px 16px", borderRadius:10, border:"1px solid #e5e7eb",
              fontSize:14, background:"#f9fafb" },
  btn:      { padding:"14px", background:"linear-gradient(135deg,#667eea,#764ba2)",
              color:"#fff", border:"none", borderRadius:10, fontSize:15,
              fontWeight:700, cursor:"pointer", marginTop:4,
              boxShadow:"0 4px 16px rgba(102,126,234,0.35)" },
};
