import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import { getNotifications } from "../api";
import AppHeader from "./AppHeader";

const NAV = {
  ADMIN: [
    { to: "/", icon: "⌂", label: "Dashboard", exact: true },
    { to: "/students", icon: "◎", label: "Students" },
    { to: "/teachers", icon: "✦", label: "Teachers" },
    { to: "/classes", icon: "▦", label: "Classes" },
    { to: "/halaqas", icon: "◉", label: "Halaqas" },
    { to: "/subcis", icon: "☽", label: "Subcis" },
    { to: "/memorization", icon: "◈", label: "Memorization" },
    { to: "/attendance", icon: "✓", label: "Attendance" },
    { to: "/exams", icon: "◫", label: "Exams" },
    { to: "/schedule", icon: "⊡", label: "Schedule" },
    { to: "/parents", icon: "◑", label: "Parents" },
    { to: "/payments", icon: "◇", label: "Payments" },
    { to: "/salaries", icon: "✧", label: "Salaries" },
    {
      to: "/notifications",
      icon: "◆",
      label: "Notifications",
      badgeKey: "notifications",
    },
    { to: "/reports", icon: "◰", label: "Reports" },
    { to: "/users", icon: "⊛", label: "Users" },
    { to: "/settings", icon: "⚙", label: "Settings" },
  ],
  TEACHER: [
    { to: "/teacher", icon: "⌂", label: "Dashboard", exact: true },
    {
      to: "/notifications",
      icon: "◆",
      label: "Notifications",
      badgeKey: "notifications",
    },
    { to: "/settings", icon: "⚙", label: "Settings" },
  ],
  PARENT: [
    { to: "/parent", icon: "◑", label: "My Children", exact: true },
    {
      to: "/notifications",
      icon: "◆",
      label: "Notifications",
      badgeKey: "notifications",
    },
    { to: "/settings", icon: "⚙", label: "Settings" },
  ],
  STUDENT: [
    { to: "/student", icon: "◎", label: "My Profile", exact: true },
    {
      to: "/notifications",
      icon: "◆",
      label: "Notifications",
      badgeKey: "notifications",
    },
    { to: "/settings", icon: "⚙", label: "Settings" },
  ],
};

function LogoMark() {
  return (
    <div className="app-sidebar__logo" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const role = user?.role || "ADMIN";
  const navItems = useMemo(() => NAV[role] || NAV.ADMIN, [role]);

  useEffect(() => {
    getNotifications()
      .then((res) => {
        const list = res?.data ?? [];
        const unread = Array.isArray(list)
          ? list.filter((n) => !n.isRead).length
          : 0;
        setUnreadCount(unread);
      })
      .catch(() => {});
  }, []);

  const getBadge = (key) => {
    if (key === "notifications" && unreadCount > 0) return unreadCount;
    return null;
  };

  return (
    <div className="app-shell">
      <aside
        className={`app-sidebar${collapsed ? " is-collapsed" : ""}`}
        aria-label="Main navigation"
      >
        <div className="app-sidebar__header">
          <div className="app-sidebar__brand">
            <LogoMark />
            {!collapsed && <div className="app-sidebar__title">Markiz</div>}
          </div>
        </div>

        <nav className="app-sidebar__nav">
          {navItems.map(({ to, icon, label, exact, badgeKey }) => {
            const badge = badgeKey ? getBadge(badgeKey) : null;
            return (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className={({ isActive }) =>
                  `app-sidebar__link${isActive ? " is-active" : ""}`
                }
                title={collapsed ? label : undefined}
              >
                <span className="app-sidebar__link-icon">{icon}</span>
                {!collapsed && (
                  <span className="app-sidebar__link-label">{label}</span>
                )}
                {badge != null && (
                  <span className="app-sidebar__badge">
                    {collapsed ? "" : badge > 99 ? "99+" : badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div
        className={`app-layout${collapsed ? " is-collapsed" : ""}`}
      >
        <AppHeader
          onMenuClick={() => setCollapsed(!collapsed)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <div className="app-main-content">
          <Outlet context={{ searchQuery }} />
        </div>
      </div>
    </div>
  );
}
