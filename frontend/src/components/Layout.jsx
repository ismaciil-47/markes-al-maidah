import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const ROLE_COLORS = { ADMIN:"#c8a96e", TEACHER:"#2dd4c4", STUDENT:"#a78bfa", PARENT:"#f97316" };

// Nav groups per role
const NAV = {
  ADMIN: [
    { group:"Academic", items:[
      { to:"/",            icon:"⊞", label:"Dashboard", exact:true },
      { to:"/students",    icon:"◎", label:"Students" },
      { to:"/teachers",    icon:"✦", label:"Teachers" },
      { to:"/classes",     icon:"▦", label:"Classes" },
      { to:"/halaqas",     icon:"◉", label:"Halaqas" },
    ]},
    { group:"Quran", items:[
      { to:"/subcis",       icon:"☽", label:"Subcis" },
      { to:"/memorization", icon:"◈", label:"Memorization" },
    ]},
    { group:"Operations", items:[
      { to:"/attendance",  icon:"✓", label:"Attendance" },
      { to:"/exams",       icon:"◫", label:"Exams" },
      { to:"/schedule",    icon:"⊡", label:"Schedule" },
      { to:"/parents",     icon:"◑", label:"Parents" },
    ]},
    { group:"Finance", items:[
      { to:"/payments",    icon:"◇", label:"Payments" },
      { to:"/salaries",    icon:"✧", label:"Salaries" },
    ]},
    { group:"System", items:[
      { to:"/notifications", icon:"◆", label:"Notifications" },
      { to:"/reports",       icon:"◰", label:"Reports" },
      { to:"/users",         icon:"⊛", label:"Users" },
      { to:"/settings",      icon:"⚙", label:"Settings" },
    ]},
  ],
  TEACHER: [
    { group:"My Portal", items:[
      { to:"/teacher",       icon:"⊞", label:"Dashboard",    exact:true },
      { to:"/notifications", icon:"◆", label:"Notifications" },
      { to:"/settings",      icon:"⚙", label:"Settings" },
    ]},
  ],
  PARENT: [
    { group:"My Portal", items:[
      { to:"/parent",        icon:"◑", label:"My Children",  exact:true },
      { to:"/notifications", icon:"◆", label:"Notifications" },
      { to:"/settings",      icon:"⚙", label:"Settings" },
    ]},
  ],
  STUDENT: [
    { group:"My Portal", items:[
      { to:"/student",       icon:"◎", label:"My Profile",   exact:true },
      { to:"/notifications", icon:"◆", label:"Notifications" },
      { to:"/settings",      icon:"⚙", label:"Settings" },
    ]},
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const role    = user?.role || "ADMIN";
  const navGroups = NAV[role] || NAV.ADMIN;
  const roleColor = ROLE_COLORS[role] || "#c8a96e";

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={{ display:"flex", minHeight:"100vh", position:"relative", zIndex:1 }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: collapsed ? 64 : 260,
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        position: "fixed", top:0, left:0, bottom:0,
        zIndex: 100,
        transition: "width 0.25s ease",
        overflow: "hidden",
      }}>

        {/* Logo */}
        <div style={{
          padding: collapsed ? "1.25rem 0" : "1.25rem",
          borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: "0.75rem",
          justifyContent: collapsed ? "center" : "space-between",
          minHeight: 72,
        }}>
          {!collapsed && (
            <div style={{ minWidth:0 }}>
              <div style={{ fontFamily:"'Cinzel',serif", fontSize:"0.95rem", letterSpacing:"0.18em", color:"var(--gold)", fontWeight:700, lineHeight:1 }}>MARKIZ</div>
              <div style={{ fontFamily:"'Noto Naskh Arabic',serif", fontSize:"0.78rem", color:"var(--text-secondary)", marginTop:4 }}>المدرسة الإسلامية</div>
            </div>
          )}
          {collapsed && <span style={{ color:"var(--gold)", fontSize:"1.1rem" }}>☽</span>}
          <button onClick={() => setCollapsed(!collapsed)} style={{
            background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer",
            padding:"4px 6px", fontSize:"0.75rem", flexShrink:0, borderRadius:3, transition:"all 0.15s",
          }}
          onMouseEnter={e=>{e.target.style.color="var(--gold)";e.target.style.background="rgba(200,169,110,0.1)"}}
          onMouseLeave={e=>{e.target.style.color="var(--text-muted)";e.target.style.background="transparent"}}
          >{collapsed ? "▶" : "◀"}</button>
        </div>

        {/* Role badge */}
        {!collapsed && (
          <div style={{ padding:"0.6rem 1.25rem", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:"0.5rem" }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:roleColor, flexShrink:0 }} />
            <span style={{ fontFamily:"'Cinzel',serif", fontSize:"0.65rem", letterSpacing:"0.15em", color:roleColor, textTransform:"uppercase" }}>
              {role}
            </span>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex:1, overflowY:"auto", padding:"0.5rem 0 1rem" }}>
          {navGroups.map(group => (
            <div key={group.group}>
              {!collapsed && (
                <div style={{
                  padding:"0.85rem 1.25rem 0.3rem",
                  fontFamily:"'Cinzel',serif", fontSize:"0.58rem",
                  letterSpacing:"0.2em", color:"var(--text-muted)",
                  textTransform:"uppercase",
                }}>
                  {group.group}
                </div>
              )}
              {group.items.map(({ to, icon, label, exact }) => (
                <NavLink key={to} to={to} end={exact}
                  style={({ isActive }) => ({
                    display:"flex", alignItems:"center", gap:"0.75rem",
                    padding: collapsed ? "0.65rem" : "0.6rem 1.25rem",
                    justifyContent: collapsed ? "center" : "flex-start",
                    color: isActive ? roleColor : "var(--text-secondary)",
                    textDecoration:"none",
                    fontFamily:"'Cinzel',serif", fontSize:"0.72rem",
                    letterSpacing:"0.08em", textTransform:"uppercase",
                    borderRight: isActive ? `2px solid ${roleColor}` : "2px solid transparent",
                    background: isActive ? `${roleColor}12` : "transparent",
                    transition:"all 0.15s",
                    whiteSpace:"nowrap",
                  })}
                >
                  <span style={{ fontSize:"0.85rem", flexShrink:0, opacity:0.85 }}>{icon}</span>
                  {!collapsed && label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div style={{
          borderTop:"1px solid var(--border)",
          padding: collapsed ? "0.85rem 0" : "0.85rem 1rem",
          display:"flex", alignItems:"center", gap:"0.65rem",
          justifyContent: collapsed ? "center" : "flex-start",
        }}>
          <div style={{
            width:32, height:32, borderRadius:"50%",
            background:`${roleColor}22`,
            border:`1px solid ${roleColor}88`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"'Cinzel',serif", fontSize:"0.75rem",
            color:roleColor, flexShrink:0,
          }}>
            {user?.fullName?.[0] || "?"}
          </div>
          {!collapsed && (
            <>
              <div style={{ minWidth:0, flex:1 }}>
                <div style={{ fontSize:"0.8rem", color:"var(--text-primary)", fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {user?.fullName || "User"}
                </div>
                <div style={{ fontFamily:"'Cinzel',serif", fontSize:"0.62rem", color:roleColor, letterSpacing:"0.1em", textTransform:"uppercase" }}>
                  {role}
                </div>
              </div>
              <button onClick={handleLogout} title="Sign Out"
                style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", fontSize:"0.9rem", padding:"4px", flexShrink:0, transition:"color 0.2s" }}
                onMouseEnter={e=>e.target.style.color="var(--crimson)"}
                onMouseLeave={e=>e.target.style.color="var(--text-muted)"}
              >⏻</button>
            </>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{
        flex:1,
        marginLeft: collapsed ? 64 : 260,
        transition:"margin-left 0.25s ease",
        minHeight:"100vh",
        position:"relative",
      }}>
        <Outlet />
      </main>
    </div>
  );
}
