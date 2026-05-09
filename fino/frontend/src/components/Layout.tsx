import { Outlet, NavLink, useNavigate } from "react-router-dom";

const NAV = [
  { to:"/app",              icon:"📊", label:"Dashboard"    },
  { to:"/app/transactions", icon:"💳", label:"Transactions" },
  { to:"/app/forecast",     icon:"📈", label:"Forecast"     },
  { to:"/app/advisor",      icon:"🤖", label:"AI Advisor"   },
  { to:"/app/model",        icon:"🎓", label:"ML Model"     },
  { to:"/app/settings",     icon:"⚙️", label:"Settings"     },
];

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div style={{ display:"flex", minHeight:"100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width:240, background:"linear-gradient(180deg,#1a1f36 0%,#0f172a 100%)",
        display:"flex", flexDirection:"column", padding:"0", position:"fixed",
        height:"100vh", zIndex:50, boxShadow:"4px 0 24px rgba(0,0,0,0.2)"
      }}>
        {/* Logo */}
        <div style={{ padding:"28px 24px 24px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ fontSize:22, fontWeight:800, background:"linear-gradient(135deg,#667eea,#a78bfa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", cursor:"pointer" }}
            onClick={() => navigate("/")}>
            💰 FinO
          </div>
          <p style={{ color:"#475569", fontSize:11, marginTop:4 }}>Personal Finance Manager</p>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"20px 12px", display:"flex", flexDirection:"column", gap:4 }}>
          {NAV.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to==="/app"} style={({ isActive }) => ({
              display:"flex", alignItems:"center", gap:12,
              padding:"11px 14px", borderRadius:10, textDecoration:"none",
              color: isActive ? "#fff" : "#64748b",
              background: isActive ? "linear-gradient(135deg,rgba(102,126,234,0.25),rgba(118,75,162,0.15))" : "transparent",
              border: isActive ? "1px solid rgba(102,126,234,0.3)" : "1px solid transparent",
              fontWeight: isActive ? 600 : 400, fontSize:14,
              transition:"all 0.2s",
            })}>
              <span style={{ fontSize:16 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom hint */}
        <div style={{ padding:"16px 24px", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <p style={{ color:"#334155", fontSize:11, lineHeight:1.5 }}>
            Powered by LSTM &<br/>Random Forest AI
          </p>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, marginLeft:240, minHeight:"100vh", background:"#f0f2f8" }}>
        <div style={{ padding:"32px 36px", minHeight:"100vh" }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
