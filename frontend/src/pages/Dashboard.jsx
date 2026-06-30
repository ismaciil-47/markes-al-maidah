import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllStudents,
  getAllTeachers,
  getAllClasses,
  getAllHalaqas,
} from "../api";
import { parseList } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

const StatIcons = {
  students: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 12v5c0 1.1 2.7 2 6 2s6-.9 6-2v-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  teachers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="12" cy="7" r="4" />
      <path d="M5.5 21v-1a6.5 6.5 0 0 1 13 0v1" strokeLinecap="round" />
      <path d="M17 11l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  classes: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M9 4v16" strokeLinecap="round" />
    </svg>
  ),
  halaqas: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2" strokeLinecap="round" />
    </svg>
  ),
};

const TABLE_CONFIG = {
  students: {
    label: "Students",
    href: "/students",
    variant: "stat-card--students",
    columns: ["#", "Name", "Email", "Gender", "Class", "Status"],
  },
  teachers: {
    label: "Teachers",
    href: "/teachers",
    variant: "stat-card--teachers",
    columns: ["#", "Name", "Email", "Phone", "Salary", "Status"],
  },
  classes: {
    label: "Classes",
    href: "/classes",
    variant: "stat-card--classes",
    columns: ["#", "Class", "Teacher", "Students", "Halaqas"],
  },
  halaqas: {
    label: "Halaqas",
    href: "/halaqas",
    variant: "stat-card--halaqas",
    columns: ["#", "Halaqa", "Teacher", "Class", "Leader", "Students"],
  },
};

const PREVIEW_LIMIT = 8;

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const tableRef = useRef(null);
  const [activeTable, setActiveTable] = useState("students");
  const [loading, setLoading] = useState(true);
  const [lists, setLists] = useState({
    students: [],
    teachers: [],
    classes: [],
    halaqas: [],
  });

  useEffect(() => {
    Promise.allSettled([
      getAllStudents(),
      getAllTeachers(),
      getAllClasses(),
      getAllHalaqas(),
    ])
      .then(([s, t, c, h]) => {
        setLists({
          students: parseList(s.value),
          teachers: parseList(t.value),
          classes: parseList(c.value),
          halaqas: parseList(h.value),
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { key: "students", ...TABLE_CONFIG.students, value: lists.students.length },
    { key: "teachers", ...TABLE_CONFIG.teachers, value: lists.teachers.length },
    { key: "classes", ...TABLE_CONFIG.classes, value: lists.classes.length },
    { key: "halaqas", ...TABLE_CONFIG.halaqas, value: lists.halaqas.length },
  ];

  const handleCardClick = (key) => {
    setActiveTable(key);
    requestAnimationFrame(() => {
      tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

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

  const active = TABLE_CONFIG[activeTable];
  const rows = lists[activeTable].slice(0, PREVIEW_LIMIT);
  const total = lists[activeTable].length;

  const renderRows = () => {
    if (loading) {
      return (
        <tr className="loading-row">
          <td colSpan={active.columns.length}>
            <span className="spinner" />
          </td>
        </tr>
      );
    }

    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={active.columns.length}>
            <div className="empty-state">
              <div className="empty-state-text">No {active.label.toLowerCase()} found</div>
            </div>
          </td>
        </tr>
      );
    }

    if (activeTable === "students") {
      return rows.map((s, i) => (
        <tr key={s.id}>
          <td>{i + 1}</td>
          <td>{s.user?.fullName || "—"}</td>
          <td>{s.user?.email || "—"}</td>
          <td>{s.gender || "—"}</td>
          <td>{s.class?.name || "—"}</td>
          <td>
            <span className={`badge ${s.active ? "badge-success" : "badge-danger"}`}>
              {s.active ? "Active" : "Inactive"}
            </span>
          </td>
        </tr>
      ));
    }

    if (activeTable === "teachers") {
      return rows.map((t, i) => (
        <tr key={t.id}>
          <td>{i + 1}</td>
          <td>{t.user?.fullName || "—"}</td>
          <td>{t.user?.email || "—"}</td>
          <td>{t.user?.phone || "—"}</td>
          <td>${(t.salary || 0).toLocaleString()}</td>
          <td>
            <span
              className={`badge ${t.user?.isActive !== false ? "badge-success" : "badge-danger"}`}
            >
              {t.user?.isActive !== false ? "Active" : "Inactive"}
            </span>
          </td>
        </tr>
      ));
    }

    if (activeTable === "classes") {
      return rows.map((c, i) => (
        <tr key={c.id}>
          <td>{i + 1}</td>
          <td>{c.name}</td>
          <td>{c.teacher?.user?.fullName || "—"}</td>
          <td>{c._count?.students ?? 0}</td>
          <td>{c._count?.halaqas ?? 0}</td>
        </tr>
      ));
    }

    return rows.map((h, i) => (
      <tr key={h.id}>
        <td>{i + 1}</td>
        <td>{h.name}</td>
        <td>{h.teacher?.user?.fullName || "—"}</td>
        <td>{h.class?.name || "—"}</td>
        <td>{h.leader?.user?.fullName || "—"}</td>
        <td>{h._count?.students ?? 0}</td>
      </tr>
    ));
  };

  return (
    <div className="page-wrapper">
      <section className="dashboard-hero">
        <p className="dashboard-hero__greeting">السلام عليكم ورحمة الله</p>
        <h1 className="dashboard-hero__title">
          Welcome back,{" "}
          <span>{user?.fullName?.split(" ")[0] || "Admin"}</span>
        </h1>
        <p className="dashboard-hero__subtitle">
          Here&apos;s an overview of Markiz Islamic School
        </p>
      </section>

      <section className="grid-4 dashboard-stats" aria-label="School statistics">
        {statCards.map(({ key, label, value, variant }) => (
          <StatCard
            key={key}
            label={label}
            value={loading ? "—" : value}
            variant={variant}
            icon={StatIcons[key]}
            selected={activeTable === key}
            onClick={() => handleCardClick(key)}
          />
        ))}
      </section>

      <section
        ref={tableRef}
        className={`dashboard-table-panel dashboard-table-panel--${activeTable}`}
        aria-label={`${active.label} table`}
      >
        <div className="dashboard-table-panel__header">
          <h2 className="dashboard-table-panel__title">{active.label} Table</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate(active.href)}
          >
            View all {total} →
          </button>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {active.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>{renderRows()}</tbody>
            </table>
          </div>
        </div>
        {!loading && total > PREVIEW_LIMIT && (
          <p className="dashboard-table-panel__hint">
            Showing {PREVIEW_LIMIT} of {total}.{" "}
            <button
              type="button"
              className="dashboard-table-panel__link"
              onClick={() => navigate(active.href)}
            >
              Open full table
            </button>
          </p>
        )}
      </section>

      <section className="dashboard-panels">
        <div className="card">
          <div className="card-header">Quick Actions</div>
          <div className="dashboard-link-list">
            {quickLinks.map(({ href, label, icon }) => (
              <button
                key={href}
                type="button"
                className="dashboard-link"
                onClick={() => navigate(href)}
              >
                <span className="dashboard-link__icon">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">All Modules</div>
          <div className="dashboard-modules">
            {modules.map(({ href, label, icon }) => (
              <button
                key={href}
                type="button"
                className="dashboard-module"
                onClick={() => navigate(href)}
              >
                <span className="dashboard-module__icon">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
