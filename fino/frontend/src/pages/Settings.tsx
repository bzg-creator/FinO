import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

interface User { id: number; email: string; username: string; created_at: string; }

export default function Settings() {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/auth/me").then(r => setUser(r.data)).catch(() => {});
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const joined = user ? new Date(user.created_at).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" }) : "—";

  return (
    <div style={{ maxWidth:700 }}>
      <h2 style={S.title}>Settings</h2>

      {/* Profile card */}
      <div style={S.card}>
        <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:28 }}>
          <div style={{
            width:72, height:72, borderRadius:"50%",
            background:"linear-gradient(135deg,#667eea,#764ba2)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:28, color:"#fff", fontWeight:700, flexShrink:0
          }}>
            {user?.username?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <h3 style={{ fontSize:20, fontWeight:700, color:"#1a1f36" }}>{user?.username ?? "Loading..."}</h3>
            <p style={{ color:"#94a3b8", fontSize:14 }}>{user?.email ?? ""}</p>
            <p style={{ color:"#94a3b8", fontSize:12, marginTop:4 }}>Member since {joined}</p>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          {[
            { label:"User ID",  value:`#${user?.id ?? "—"}` },
            { label:"Username", value:user?.username ?? "—" },
            { label:"Email",    value:user?.email ?? "—" },
            { label:"Joined",   value:joined },
          ].map(({ label, value }) => (
            <div key={label} style={S.infoItem}>
              <p style={S.infoLabel}>{label}</p>
              <p style={S.infoValue}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* App info */}
      <div style={S.card}>
        <h3 style={S.sectionTitle}>About FinO</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          {[
            { label:"Version",    value:"1.0.0" },
            { label:"Stack",      value:"React + FastAPI" },
            { label:"Database",   value:"PostgreSQL 18" },
            { label:"ML Models",  value:"LSTM + Random Forest" },
            { label:"University", value:"Astana IT University" },
            { label:"Authors",    value:"Bekzhan & Aidyn" },
          ].map(({ label, value }) => (
            <div key={label} style={S.infoItem}>
              <p style={S.infoLabel}>{label}</p>
              <p style={S.infoValue}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div style={{ ...S.card, border:"1px solid #fee2e2" }}>
        <h3 style={{ ...S.sectionTitle, color:"#dc2626" }}>Account</h3>
        <p style={{ color:"#94a3b8", fontSize:14, marginBottom:20 }}>
          Sign out from your FinO account on this device.
        </p>
        <button onClick={logout} style={{
          padding:"12px 28px", background:"#fff", color:"#dc2626",
          border:"2px solid #dc2626", borderRadius:10, fontSize:14,
          fontWeight:700, cursor:"pointer", transition:"all 0.2s"
        }}
          onMouseEnter={e => { const el = e.currentTarget; el.style.background="#dc2626"; el.style.color="#fff"; }}
          onMouseLeave={e => { const el = e.currentTarget; el.style.background="#fff"; el.style.color="#dc2626"; }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  title:       { fontSize:24, fontWeight:700, color:"#1a1f36", marginBottom:24 },
  card:        { background:"#fff", borderRadius:16, padding:"28px 32px", marginBottom:20,
                 boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
  sectionTitle:{ fontSize:16, fontWeight:700, color:"#1a1f36", marginBottom:20 },
  infoItem:    { background:"#f8fafc", borderRadius:10, padding:"14px 16px" },
  infoLabel:   { color:"#94a3b8", fontSize:12, marginBottom:4, fontWeight:500 },
  infoValue:   { color:"#1a1f36", fontSize:15, fontWeight:600 },
};
