import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Register() {
  const [form,    setForm]    = useState({ email:"", username:"", password:"" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Registration failed");
    } finally { setLoading(false); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div style={S.page}>
      <div style={S.left}>
        <div style={S.brand} onClick={() => navigate("/")}>💰 FinO</div>
        <h1 style={S.heroText}>Start your journey to financial clarity</h1>
        <p style={S.heroSub}>Create your free account and let AI help you understand and predict your spending habits.</p>
        <div style={{ marginTop:48 }}>
          <div style={S.stepCard}>
            <span style={S.stepNum}>1</span>
            <div><strong style={{ color:"#fff" }}>Create account</strong><br/><span style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>Takes less than a minute</span></div>
          </div>
          <div style={S.stepCard}>
            <span style={S.stepNum}>2</span>
            <div><strong style={{ color:"#fff" }}>Add transactions</strong><br/><span style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>Log your daily expenses</span></div>
          </div>
          <div style={S.stepCard}>
            <span style={S.stepNum}>3</span>
            <div><strong style={{ color:"#fff" }}>Get AI insights</strong><br/><span style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>See forecasts and analytics</span></div>
          </div>
        </div>
      </div>

      <div style={S.right}>
        <div style={S.card}>
          <h2 style={S.title}>Create account</h2>
          <p style={S.subtitle}>Free forever. No credit card required.</p>

          <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div style={S.field}>
              <label style={S.label}>Email address</label>
              <input style={S.input} type="email" placeholder="you@example.com"
                value={form.email} onChange={set("email")} required/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Username</label>
              <input style={S.input} placeholder="your_username"
                value={form.username} onChange={set("username")} required/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Password</label>
              <input style={S.input} type="password" placeholder="Min. 8 characters"
                value={form.password} onChange={set("password")} required minLength={6}/>
            </div>

            {error && (
              <div style={{ background:"#fff5f5", border:"1px solid #fed7d7", borderRadius:8, padding:"10px 14px", color:"#c53030", fontSize:13 }}>
                ⚠️ {error}
              </div>
            )}

            <button style={{ ...S.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p style={{ textAlign:"center", color:"#94a3b8", marginTop:24, fontSize:14 }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color:"#667eea", fontWeight:600 }}>Sign in</Link>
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
  left:     { flex:1, background:"linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)",
              padding:"60px 80px", display:"flex", flexDirection:"column", justifyContent:"center" },
  brand:    { fontSize:24, fontWeight:800, color:"#a78bfa", marginBottom:48, cursor:"pointer", width:"fit-content" },
  heroText: { fontSize:34, fontWeight:700, color:"#fff", lineHeight:1.3, marginBottom:16, maxWidth:400 },
  heroSub:  { color:"rgba(255,255,255,0.5)", fontSize:15, lineHeight:1.7, maxWidth:380 },
  right:    { width:500, background:"#f8faff", display:"flex", alignItems:"center", justifyContent:"center", padding:40 },
  card:     { background:"#fff", borderRadius:20, padding:40, width:"100%", boxShadow:"0 8px 40px rgba(0,0,0,0.08)" },
  title:    { fontSize:26, fontWeight:700, color:"#1a1f36", marginBottom:6 },
  subtitle: { color:"#94a3b8", marginBottom:28, fontSize:14 },
  field:    { display:"flex", flexDirection:"column", gap:6 },
  label:    { fontSize:13, fontWeight:600, color:"#374151" },
  input:    { padding:"12px 16px", borderRadius:10, border:"1px solid #e5e7eb", fontSize:14, background:"#f9fafb" },
  btn:      { padding:"14px", background:"linear-gradient(135deg,#667eea,#764ba2)", color:"#fff",
              border:"none", borderRadius:10, fontSize:15, fontWeight:700, cursor:"pointer",
              marginTop:4, boxShadow:"0 4px 16px rgba(102,126,234,0.35)" },
  stepCard: { display:"flex", alignItems:"center", gap:16, marginBottom:20 },
  stepNum:  { width:36, height:36, borderRadius:"50%", background:"rgba(102,126,234,0.25)",
              border:"1px solid rgba(102,126,234,0.4)", display:"flex", alignItems:"center",
              justifyContent:"center", color:"#a78bfa", fontWeight:700, fontSize:15, flexShrink:0 },
};
