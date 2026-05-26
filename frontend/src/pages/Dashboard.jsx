import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllStudents,
  getAllTeachers,
  getAllClasses,
  getAllHalaqas,
} from "../api";
import { parseList } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

const ROLE_COLORS = {
  ADMIN: "var(--gold)",
  TEACHER: "var(--teal)",
  STUDENT: "#a78bfa",
  PARENT: "#f97316",
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classes: 0,
    halaqas: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      getAllStudents(),
      getAllTeachers(),
      getAllClasses(),
      getAllHalaqas(),
    ])
      .then(([s, t, c, h]) => {
        setStats({
          students: parseList(s.value).length,
          teachers: parseList(t.value).length,
          classes: parseList(c.value).length,
          halaqas: parseList(h.value).length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const quickLinks = [
    { href: "/students", label: "Register Student", icon: "◎" },
    { href: "/teachers", label: "Add Teacher", icon: "✦" },
    { href: "/attendance", label: "Mark Attendance", icon: "✓" },
    { href: "/payments", label: "Record Payment", icon: "◇" },
    { href: "/subcis", label: "New Subcis Session", icon: "☽" },
    { href: "/memorization", label: "Set Memory Target", icon: "◈" },
  ];

  const modules = [
    { href: "/halaqas", label: "Halaqas", icon: "◉" },
    { href: "/exams", label: "Exams", icon: "◫" },
    { href: "/schedule", label: "Schedule", icon: "⊡" },
    { href: "/parents", label: "Parents", icon: "◑" },
    { href: "/salaries", label: "Salaries", icon: "✧" },
    { href: "/reports", label: "Reports", icon: "◰" },
    { href: "/notifications", label: "Notifications", icon: "◆" },
    { href: "/users", label: "Users", icon: "⊛" },
  ];

  return (
    <div className="page-wrapper">
      {/* Welcome */}
      <div style={{ marginBottom: "2rem" }}>
        <div
          style={{
            fontFamily: "'Noto Naskh Arabic',serif",
            fontSize: "1.05rem",
            color: "var(--gold-dim)",
            marginBottom: "0.3rem",
          }}
        >
          السلام عليكم ورحمة الله
        </div>
        <h1
          style={{
            fontFamily: "'Cinzel',serif",
            fontSize: "1.7rem",
            fontWeight: 700,
            color: "var(--text-primary)",
            letterSpacing: "0.04em",
          }}
        >
          Welcome back, {user?.fullName?.split(" ")[0] || "Admin"}
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            marginTop: "0.25rem",
            fontSize: "0.95rem",
          }}
        >
          Here's an overview of Markiz Islamic School
        </p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
        {[
          {
            label: "Students",
            value: stats.students,
            icon: "◎",
            color: "#60a5fa",
            href: "/students",
          },
          {
            label: "Teachers",
            value: stats.teachers,
            icon: "✦",
            color: "var(--teal)",
            href: "/teachers",
          },
          {
            label: "Classes",
            value: stats.classes,
            icon: "▦",
            color: "var(--gold)",
            href: "/classes",
          },
          {
            label: "Halaqas",
            value: stats.halaqas,
            icon: "◉",
            color: "#a78bfa",
            href: "/halaqas",
          },
        ].map(({ label, value, icon, color, href }) => (
          <div
            key={label}
            className="stat-card"
            style={{ cursor: "pointer" }}
            onClick={() => navigate(href)}
          >
            <div className="stat-icon" style={{ color, opacity: 0.5 }}>
              {icon}
            </div>
            <div className="stat-value" style={{ color, fontSize: "2.2rem" }}>
              {loading ? "—" : value}
            </div>
            <div className="stat-label">{label}</div>
            <div
              className="separator"
              style={{
                background: `linear-gradient(90deg,${color},transparent)`,
              }}
            />
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">Quick Actions</div>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}
          >
            {quickLinks.map(({ href, label, icon }) => (
              <a
                key={href}
                href={href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  fontFamily: "'Crimson Pro',serif",
                  fontSize: "0.95rem",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--gold-dim)";
                  e.currentTarget.style.color = "var(--gold)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.color = "var(--text-primary)";
                }}
              >
                <span
                  style={{
                    color: "var(--gold)",
                    fontFamily: "'Cinzel',serif",
                    fontSize: "0.85rem",
                  }}
                >
                  {icon}
                </span>
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* Modules */}
        <div className="card">
          <div className="card-header">All Modules</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.5rem",
            }}
          >
            {modules.map(({ href, label, icon }) => (
              <a
                key={href}
                href={href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.65rem 0.85rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--text-secondary)",
                  textDecoration: "none",
                  fontFamily: "'Cinzel',serif",
                  fontSize: "0.72rem",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "var(--gold)";
                  e.currentTarget.style.borderColor = "var(--gold-dim)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "var(--text-secondary)";
                  e.currentTarget.style.borderColor = "var(--border)";
                }}
              >
                <span style={{ opacity: 0.7, fontSize: "0.85rem" }}>
                  {icon}
                </span>
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
