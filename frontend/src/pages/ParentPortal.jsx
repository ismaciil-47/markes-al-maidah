import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast, ToastContainer } from "../components/Toast";

const BASE = "http://localhost:8081/api";
const tFetch = async (path) => {
  const token = localStorage.getItem("token");
  const r = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "Error");
  return d;
};

const Stat = ({ label, value, color = "var(--gold)" }) => (
  <div className="stat-card">
    <div className="stat-value" style={{ color, fontSize: "2rem" }}>
      {value}
    </div>
    <div className="stat-label">{label}</div>
    <div
      className="separator"
      style={{ background: `linear-gradient(90deg,${color},transparent)` }}
    />
  </div>
);

const InfoRow = ({ label, value }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "0.55rem 0",
      borderBottom: "1px solid rgba(200,169,110,0.08)",
    }}
  >
    <span
      style={{
        fontSize: "0.78rem",
        color: "var(--text-muted)",
        fontFamily: "'Cinzel',serif",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      {label}
    </span>
    <span style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>
      {value || "—"}
    </span>
  </div>
);

export default function ParentPortal() {
  const { user } = useAuth();
  const { toasts, addToast } = useToast();
  const [children, setChildren] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childTab, setChildTab] = useState("overview");
  const [childData, setChildData] = useState({});
  const [loading, setLoading] = useState(true);
  const [childLoading, setChildLoading] = useState(false);

  // Load all children on mount
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Backend: { message, data: { data: [...], payments: [...] } }
        const res = await tFetch("/students/parent/children");
        setChildren(Array.isArray(res.data?.data) ? res.data.data : []);
        setPayments(Array.isArray(res.data?.payments) ? res.data.payments : []);
      } catch (e) {
        addToast(e.message, "error");
      }
      setLoading(false);
    };
    load();
  }, []);

  // Load child detail when selected
  const selectChild = async (child) => {
    setSelectedChild(child);
    setChildTab("overview");
    setChildData({});
    setChildLoading(true);
    try {
      const [detail, att, res, pay, sub, mem] = await Promise.allSettled([
        tFetch(`/students/parent/child/${child.id}`),
        tFetch(`/students/parent/child/${child.id}/attendance`),
        tFetch(`/students/parent/child/${child.id}/results`),
        tFetch(`/students/parent/child/${child.id}/payments`),
        tFetch(`/students/parent/child/${child.id}/subcis`),
        tFetch(`/students/parent/child/${child.id}/memorization`),
      ]);
      // Each endpoint: { message, data: { data:[...], summary:{...} } }
      // detail endpoint: { message, data: { student:{...} } } or flat
      const toNested = (settled) => {
        if (settled.status !== "fulfilled" || !settled.value) return null;
        const v = settled.value;
        // Normalize to { data: [...], summary: {...} }
        return {
          data: v.data?.data ?? (Array.isArray(v.data) ? v.data : []),
          summary: v.data?.summary ?? null,
        };
      };
      setChildData({
        detail:
          detail.status === "fulfilled"
            ? (detail.value?.data?.data ?? detail.value?.data ?? detail.value)
            : null,
        attendance: toNested(att),
        results: toNested(res),
        payments: toNested(pay),
        subcis: toNested(sub),
        memorization: toNested(mem),
      });
    } catch (e) {
      addToast(e.message, "error");
    }
    setChildLoading(false);
  };

  const student = childData.detail || selectedChild;
  const att = Array.isArray(childData.attendance?.data)
    ? childData.attendance.data
    : [];
  const attSum = childData.attendance?.summary || null;
  const results = Array.isArray(childData.results?.data)
    ? childData.results.data
    : [];
  const resultSum = childData.results?.summary || null;
  const payItems = Array.isArray(childData.payments?.data)
    ? childData.payments.data
    : [];
  const paySum = childData.payments?.summary || null;
  const subcis = Array.isArray(childData.subcis?.data)
    ? childData.subcis.data
    : [];
  const subcisSum = childData.subcis?.summary || null;
  const memoItems = Array.isArray(childData.memorization?.data)
    ? childData.memorization.data
    : [];
  const memoSum = childData.memorization?.summary || null;

  const attRate = attSum ? parseFloat(attSum.percentage) : 0;
  const attColor =
    attRate >= 80
      ? "var(--teal)"
      : attRate >= 60
        ? "#f59e0b"
        : "var(--crimson)";

  const CHILD_TABS = [
    { key: "overview", label: "Overview", icon: "◎" },
    { key: "attendance", label: "Attendance", icon: "✓" },
    { key: "results", label: "Exams", icon: "◈" },
    { key: "payments", label: "Payments", icon: "◇" },
    { key: "subcis", label: "Subcis", icon: "☽" },
    { key: "memorization", label: "Memorization", icon: "◉" },
  ];

  const STATUS_MEMO = {
    PENDING: "badge-warning",
    IN_PROGRESS: "badge-neutral",
    ACHIEVED: "badge-success",
    FAILED: "badge-danger",
  };

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <span className="spinner" />
      </div>
    );

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <div>
          <h1 className="page-title">Parent Portal</h1>
          <div
            style={{
              fontSize: "0.82rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            {user?.fullName}
          </div>
        </div>
        {selectedChild && (
          <button
            className="btn btn-secondary"
            onClick={() => {
              setSelectedChild(null);
              setChildData({});
            }}
          >
            ← All Children
          </button>
        )}
      </div>

      {/* ── Children overview (no child selected) ── */}
      {!selectedChild && (
        <>
          {children.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">◑</div>
              <div className="empty-state-text">
                No children linked to your account
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  color: "var(--text-muted)",
                  marginTop: "0.5rem",
                }}
              >
                Please contact the school administrator to link your children.
              </div>
            </div>
          ) : (
            <>
              <div className="grid-3" style={{ marginBottom: "2rem" }}>
                <Stat
                  label="Children Enrolled"
                  value={children.length}
                  color="var(--gold)"
                />
                <Stat
                  label="Active"
                  value={children.filter((c) => c.active).length}
                  color="var(--teal)"
                />
                <Stat
                  label="Recent Payments"
                  value={payments.length}
                  color="#a78bfa"
                />
              </div>

              <h2
                style={{
                  fontFamily: "'Cinzel',serif",
                  fontSize: "0.85rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "var(--gold)",
                  marginBottom: "1rem",
                }}
              >
                Your Children
              </h2>

              <div className="grid-2" style={{ marginBottom: "2rem" }}>
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="card"
                    style={{ cursor: "pointer", transition: "all 0.2s" }}
                    onClick={() => selectChild(child)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--gold-dim)";
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "1rem",
                        alignItems: "center",
                        marginBottom: "1rem",
                      }}
                    >
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: "50%",
                          background:
                            child.gender === "FEMALE"
                              ? "rgba(244,114,182,0.12)"
                              : "rgba(96,165,250,0.12)",
                          border: `2px solid ${child.gender === "FEMALE" ? "#f472b6" : "#60a5fa"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Cinzel',serif",
                          fontSize: "1.3rem",
                          color:
                            child.gender === "FEMALE" ? "#f472b6" : "#60a5fa",
                          flexShrink: 0,
                        }}
                      >
                        {(child.user?.fullName || "?")[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.95rem",
                            color: "var(--gold)",
                            marginBottom: "0.2rem",
                          }}
                        >
                          {child.user?.fullName}
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <span
                            className={`badge ${child.active ? "badge-success" : "badge-danger"}`}
                          >
                            {child.active ? "Active" : "Inactive"}
                          </span>
                          <span className="badge badge-neutral">
                            {child.gender}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "0.5rem",
                        fontSize: "0.82rem",
                      }}
                    >
                      <div
                        style={{
                          padding: "0.5rem 0.75rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div
                          style={{
                            color: "var(--text-muted)",
                            marginBottom: "0.15rem",
                          }}
                        >
                          Class
                        </div>
                        <div style={{ color: "var(--gold)", fontWeight: 500 }}>
                          {child.class?.name || "Not assigned"}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "0.5rem 0.75rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div
                          style={{
                            color: "var(--text-muted)",
                            marginBottom: "0.15rem",
                          }}
                        >
                          Halaqa
                        </div>
                        <div style={{ color: "var(--teal)", fontWeight: 500 }}>
                          {child.halaqa?.name || "Not assigned"}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "0.5rem 0.75rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div
                          style={{
                            color: "var(--text-muted)",
                            marginBottom: "0.15rem",
                          }}
                        >
                          Teacher
                        </div>
                        <div style={{ color: "var(--text-secondary)" }}>
                          {child.class?.teacher?.user?.fullName || "—"}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "0.5rem 0.75rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div
                          style={{
                            color: "var(--text-muted)",
                            marginBottom: "0.15rem",
                          }}
                        >
                          Student ID
                        </div>
                        <div style={{ color: "var(--text-secondary)" }}>
                          #{child.id}
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{
                        width: "100%",
                        justifyContent: "center",
                        marginTop: "1rem",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectChild(child);
                      }}
                    >
                      View Full Records →
                    </button>
                  </div>
                ))}
              </div>

              {/* Recent payments summary */}
              {payments.length > 0 && (
                <div className="card">
                  <div className="card-header">Recent Payments</div>
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.6rem 0",
                        borderBottom: "1px solid rgba(200,169,110,0.08)",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "0.88rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {p.date ? new Date(p.date).toLocaleDateString() : "—"}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "'Cinzel',serif",
                            color: "var(--gold)",
                            fontWeight: 600,
                          }}
                        >
                          ${p.totalAmount?.toLocaleString()}
                        </span>
                        <span
                          className={`badge ${p.status === "PAID" ? "badge-success" : p.status === "PARTIAL" ? "badge-warning" : "badge-danger"}`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ── Child Detail View ── */}
      {selectedChild && (
        <>
          {childLoading ? (
            <div style={{ textAlign: "center", padding: "3rem" }}>
              <span className="spinner" />
            </div>
          ) : (
            <>
              {/* Child profile hero */}
              <div className="card" style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    display: "flex",
                    gap: "1.25rem",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      background:
                        selectedChild.gender === "FEMALE"
                          ? "rgba(244,114,182,0.12)"
                          : "rgba(96,165,250,0.12)",
                      border: `2px solid ${selectedChild.gender === "FEMALE" ? "#f472b6" : "#60a5fa"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "'Cinzel',serif",
                      fontSize: "1.5rem",
                      color:
                        selectedChild.gender === "FEMALE"
                          ? "#f472b6"
                          : "#60a5fa",
                      flexShrink: 0,
                    }}
                  >
                    {(selectedChild.user?.fullName || "?")[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "1.1rem",
                        color: "var(--text-primary)",
                        marginBottom: "0.3rem",
                      }}
                    >
                      {selectedChild.user?.fullName}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                        marginBottom: "0.4rem",
                      }}
                    >
                      <span
                        className={`badge ${selectedChild.active ? "badge-success" : "badge-danger"}`}
                      >
                        {selectedChild.active ? "Active" : "Inactive"}
                      </span>
                      <span className="badge badge-neutral">
                        {selectedChild.gender}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {selectedChild.class?.name && (
                        <span style={{ marginRight: "1rem" }}>
                          Class: <strong>{selectedChild.class.name}</strong>
                        </span>
                      )}
                      {selectedChild.halaqa?.name && (
                        <span>
                          Halaqa: <strong>{selectedChild.halaqa.name}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Quick stats */}
                  <div
                    style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}
                  >
                    {attSum && (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "0.6rem 1rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                          minWidth: 80,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "1.3rem",
                            fontWeight: 700,
                            color: attColor,
                          }}
                        >
                          {attSum.percentage}%
                        </div>
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.6rem",
                            color: "var(--text-muted)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                          }}
                        >
                          Attendance
                        </div>
                      </div>
                    )}
                    {resultSum && (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "0.6rem 1rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                          minWidth: 80,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "1.3rem",
                            fontWeight: 700,
                            color:
                              resultSum.average >= 70
                                ? "var(--teal)"
                                : "#f59e0b",
                          }}
                        >
                          {resultSum.average}
                        </div>
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.6rem",
                            color: "var(--text-muted)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                          }}
                        >
                          Avg Score
                        </div>
                      </div>
                    )}
                    {memoSum && (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "0.6rem 1rem",
                          background: "var(--bg-surface)",
                          borderRadius: "var(--radius)",
                          border: "1px solid var(--border)",
                          minWidth: 80,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "1.3rem",
                            fontWeight: 700,
                            color: "var(--gold)",
                          }}
                        >
                          {memoSum.achieved}
                        </div>
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.6rem",
                            color: "var(--text-muted)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                          }}
                        >
                          Achieved
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Child tabs */}
              <div
                className="tabs"
                style={{ marginBottom: "1.5rem", overflowX: "auto" }}
              >
                {CHILD_TABS.map((t) => (
                  <button
                    key={t.key}
                    className={`tab ${childTab === t.key ? "active" : ""}`}
                    onClick={() => setChildTab(t.key)}
                    style={{
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <span>{t.icon}</span>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Overview */}
              {childTab === "overview" && (
                <div className="grid-2">
                  <div className="card">
                    <div className="card-header">Personal Information</div>
                    <InfoRow
                      label="Full Name"
                      value={selectedChild.user?.fullName}
                    />
                    <InfoRow label="Email" value={selectedChild.user?.email} />
                    <InfoRow label="Phone" value={selectedChild.user?.phone} />
                    <InfoRow label="Gender" value={selectedChild.gender} />
                    <InfoRow
                      label="Student ID"
                      value={`#${selectedChild.id}`}
                    />
                    <InfoRow
                      label="Status"
                      value={selectedChild.active ? "Active" : "Inactive"}
                    />
                  </div>
                  <div className="card">
                    <div className="card-header">Academic Placement</div>
                    <InfoRow
                      label="Class"
                      value={selectedChild.class?.name || "Not assigned"}
                    />
                    <InfoRow
                      label="Class Teacher"
                      value={selectedChild.class?.teacher?.user?.fullName}
                    />
                    <InfoRow
                      label="Halaqa"
                      value={selectedChild.halaqa?.name || "Not assigned"}
                    />
                    <InfoRow
                      label="Halaqa Teacher"
                      value={selectedChild.halaqa?.teacher?.user?.fullName}
                    />
                    {selectedChild.leaderOf && (
                      <InfoRow
                        label="Halaqa Leader"
                        value={`Yes — ${selectedChild.leaderOf.name}`}
                      />
                    )}
                  </div>
                  {attSum && (
                    <div className="card">
                      <div className="card-header">Attendance Summary</div>
                      <div
                        style={{ textAlign: "center", marginBottom: "1rem" }}
                      >
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "2.5rem",
                            fontWeight: 700,
                            color: attColor,
                          }}
                        >
                          {attSum.percentage}%
                        </div>
                        <div
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.65rem",
                            color: "var(--text-muted)",
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                          }}
                        >
                          Attendance Rate
                        </div>
                      </div>
                      <div
                        style={{
                          height: 8,
                          background: "var(--bg-surface)",
                          borderRadius: 4,
                          overflow: "hidden",
                          marginBottom: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${attRate}%`,
                            background: attColor,
                            borderRadius: 4,
                            transition: "width 0.4s",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-around",
                        }}
                      >
                        <span className="badge badge-success">
                          Present: {attSum.present}
                        </span>
                        <span className="badge badge-danger">
                          Absent: {attSum.absent}
                        </span>
                        <span className="badge badge-neutral">
                          Total: {attSum.total}
                        </span>
                      </div>
                    </div>
                  )}
                  {resultSum && (
                    <div className="card">
                      <div className="card-header">Academic Performance</div>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "0.75rem",
                        }}
                      >
                        {[
                          {
                            label: "Average",
                            value: resultSum.average,
                            color:
                              resultSum.average >= 70
                                ? "var(--teal)"
                                : "#f59e0b",
                          },
                          {
                            label: "Grade",
                            value: resultSum.grade,
                            color: "var(--gold)",
                          },
                          {
                            label: "Highest",
                            value: resultSum.highest,
                            color: "var(--teal)",
                          },
                          {
                            label: "Lowest",
                            value: resultSum.lowest,
                            color: "var(--crimson)",
                          },
                        ].map(({ label, value, color }) => (
                          <div
                            key={label}
                            style={{
                              textAlign: "center",
                              padding: "0.75rem",
                              background: "var(--bg-surface)",
                              borderRadius: "var(--radius)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            <div
                              style={{
                                fontFamily: "'Cinzel',serif",
                                fontSize: "1.4rem",
                                fontWeight: 700,
                                color,
                              }}
                            >
                              {value}
                            </div>
                            <div
                              style={{
                                fontFamily: "'Cinzel',serif",
                                fontSize: "0.62rem",
                                color: "var(--text-muted)",
                                letterSpacing: "0.1em",
                                textTransform: "uppercase",
                                marginTop: "0.2rem",
                              }}
                            >
                              {label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Attendance */}
              {childTab === "attendance" && (
                <div>
                  {attSum && (
                    <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                      <Stat label="Total Days" value={attSum.total} />
                      <Stat
                        label="Present"
                        value={attSum.present}
                        color="var(--teal)"
                      />
                      <Stat
                        label="Absent"
                        value={attSum.absent}
                        color="var(--crimson)"
                      />
                      <Stat
                        label="Rate"
                        value={`${attSum.percentage}%`}
                        color={attColor}
                      />
                    </div>
                  )}
                  <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Day</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {att.length === 0 ? (
                            <tr>
                              <td colSpan={3}>
                                <div className="empty-state">
                                  <div className="empty-state-text">
                                    No attendance records
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            att.map((a) => (
                              <tr key={a.id}>
                                <td style={{ color: "var(--text-secondary)" }}>
                                  {new Date(a.date).toLocaleDateString("en", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </td>
                                <td
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.82rem",
                                  }}
                                >
                                  {new Date(a.date).toLocaleDateString("en", {
                                    weekday: "long",
                                  })}
                                </td>
                                <td>
                                  <span
                                    className={`badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}`}
                                  >
                                    {a.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Results */}
              {childTab === "results" && (
                <div>
                  {resultSum && (
                    <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                      <Stat label="Exams Taken" value={resultSum.totalExams} />
                      <Stat
                        label="Average"
                        value={resultSum.average}
                        color={
                          resultSum.average >= 70 ? "var(--teal)" : "#f59e0b"
                        }
                      />
                      <Stat
                        label="Highest"
                        value={resultSum.highest}
                        color="var(--teal)"
                      />
                      <Stat
                        label="Grade"
                        value={resultSum.grade}
                        color="var(--gold)"
                      />
                    </div>
                  )}
                  <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Exam</th>
                            <th>Class</th>
                            <th>Date</th>
                            <th>Marks</th>
                            <th>Grade</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.length === 0 ? (
                            <tr>
                              <td colSpan={6}>
                                <div className="empty-state">
                                  <div className="empty-state-text">
                                    No exam results yet
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            results.map((r, i) => {
                              const g =
                                r.marks >= 90
                                  ? "A+"
                                  : r.marks >= 80
                                    ? "A"
                                    : r.marks >= 70
                                      ? "B"
                                      : r.marks >= 60
                                        ? "C"
                                        : r.marks >= 50
                                          ? "D"
                                          : "F";
                              const gc =
                                r.marks >= 70
                                  ? "var(--teal)"
                                  : r.marks >= 50
                                    ? "#f59e0b"
                                    : "var(--crimson)";
                              return (
                                <tr key={r.id}>
                                  <td
                                    style={{
                                      color: "var(--text-muted)",
                                      fontSize: "0.82rem",
                                    }}
                                  >
                                    {i + 1}
                                  </td>
                                  <td style={{ fontWeight: 500 }}>
                                    {r.exam?.name || `Exam #${r.examId}`}
                                  </td>
                                  <td
                                    style={{ color: "var(--text-secondary)" }}
                                  >
                                    {r.exam?.class?.name || "—"}
                                  </td>
                                  <td
                                    style={{
                                      color: "var(--text-muted)",
                                      fontSize: "0.82rem",
                                    }}
                                  >
                                    {r.exam?.date
                                      ? new Date(
                                          r.exam.date,
                                        ).toLocaleDateString()
                                      : "—"}
                                  </td>
                                  <td
                                    style={{
                                      fontFamily: "'Cinzel',serif",
                                      fontWeight: 700,
                                      color: gc,
                                      fontSize: "1rem",
                                    }}
                                  >
                                    {r.marks}
                                  </td>
                                  <td>
                                    <span
                                      style={{
                                        fontFamily: "'Cinzel',serif",
                                        fontWeight: 700,
                                        color: gc,
                                        fontSize: "1.1rem",
                                      }}
                                    >
                                      {g}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Payments */}
              {childTab === "payments" && (
                <div>
                  {paySum && (
                    <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
                      <Stat
                        label="Total Amount"
                        value={`$${paySum.totalAmount?.toLocaleString()}`}
                        color="var(--gold)"
                      />
                      <Stat
                        label="Paid"
                        value={`$${paySum.paidAmount?.toLocaleString()}`}
                        color="var(--teal)"
                      />
                      <Stat
                        label="Pending"
                        value={`$${paySum.pendingAmount?.toLocaleString()}`}
                        color={
                          paySum.pendingAmount > 0
                            ? "var(--crimson)"
                            : "var(--teal)"
                        }
                      />
                    </div>
                  )}
                  <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payItems.length === 0 ? (
                            <tr>
                              <td colSpan={4}>
                                <div className="empty-state">
                                  <div className="empty-state-text">
                                    No payment records
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            payItems.map((p, i) => (
                              <tr key={p.id}>
                                <td
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.82rem",
                                  }}
                                >
                                  {i + 1}
                                </td>
                                <td
                                  style={{
                                    color: "var(--gold)",
                                    fontFamily: "'Cinzel',serif",
                                    fontWeight: 600,
                                  }}
                                >
                                  ${p.amount?.toLocaleString()}
                                </td>
                                <td>
                                  <span
                                    className={`badge ${p.payment?.status === "PAID" ? "badge-success" : p.payment?.status === "PARTIAL" ? "badge-warning" : "badge-danger"}`}
                                  >
                                    {p.payment?.status || "—"}
                                  </span>
                                </td>
                                <td
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.82rem",
                                  }}
                                >
                                  {p.payment?.date
                                    ? new Date(
                                        p.payment.date,
                                      ).toLocaleDateString()
                                    : "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Subcis */}
              {childTab === "subcis" && (
                <div>
                  {subcisSum && (
                    <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                      <Stat
                        label="Total Sessions"
                        value={subcisSum.totalSessions}
                      />
                      <Stat
                        label="Good"
                        value={subcisSum.levelCount?.GOOD || 0}
                        color="var(--teal)"
                      />
                      <Stat
                        label="Average"
                        value={subcisSum.levelCount?.AVERAGE || 0}
                        color="#f59e0b"
                      />
                      <Stat
                        label="Needs Work"
                        value={subcisSum.levelCount?.BAD || 0}
                        color="var(--crimson)"
                      />
                    </div>
                  )}
                  <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Juz</th>
                            <th>Halaqa</th>
                            <th>Teacher</th>
                            <th>Level</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subcis.length === 0 ? (
                            <tr>
                              <td colSpan={7}>
                                <div className="empty-state">
                                  <div className="empty-state-text">
                                    No subcis records yet
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            subcis.map((s, i) => (
                              <tr key={s.id}>
                                <td
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.82rem",
                                  }}
                                >
                                  {i + 1}
                                </td>
                                <td
                                  style={{
                                    color: "var(--gold)",
                                    fontFamily: "'Cinzel',serif",
                                    fontWeight: 600,
                                  }}
                                >
                                  {s.juz}
                                </td>
                                <td style={{ color: "var(--text-secondary)" }}>
                                  {s.halaqa?.name || "—"}
                                </td>
                                <td
                                  style={{
                                    color: "var(--text-secondary)",
                                    fontSize: "0.85rem",
                                  }}
                                >
                                  {s.halaqa?.teacher?.user?.fullName || "—"}
                                </td>
                                <td>
                                  {s.level ? (
                                    <span
                                      className={`badge ${s.level === "GOOD" ? "badge-success" : s.level === "AVERAGE" ? "badge-warning" : "badge-danger"}`}
                                    >
                                      {s.level}
                                    </span>
                                  ) : (
                                    <span
                                      style={{ color: "var(--text-muted)" }}
                                    >
                                      —
                                    </span>
                                  )}
                                </td>
                                <td>
                                  <span
                                    className={`badge ${s.status === "COMPLETED" ? "badge-success" : s.status === "REVIEWED" ? "badge-neutral" : "badge-warning"}`}
                                  >
                                    {s.status}
                                  </span>
                                </td>
                                <td
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.82rem",
                                  }}
                                >
                                  {s.date
                                    ? new Date(s.date).toLocaleDateString()
                                    : "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Memorization */}
              {childTab === "memorization" && (
                <div>
                  {memoSum && (
                    <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                      <Stat label="Total Targets" value={memoSum.total} />
                      <Stat
                        label="Achieved"
                        value={memoSum.achieved}
                        color="var(--teal)"
                      />
                      <Stat
                        label="In Progress"
                        value={memoSum.inProgress}
                        color="#f59e0b"
                      />
                      <Stat
                        label="Failed"
                        value={memoSum.failed}
                        color="var(--crimson)"
                      />
                    </div>
                  )}
                  <div className="grid-2">
                    {memoItems.length === 0 ? (
                      <div style={{ gridColumn: "1/-1" }}>
                        <div className="empty-state">
                          <div className="empty-state-icon">◉</div>
                          <div className="empty-state-text">
                            No memorization targets yet
                          </div>
                        </div>
                      </div>
                    ) : (
                      memoItems.map((m) => {
                        const overdue =
                          m.dueDate &&
                          new Date(m.dueDate) < new Date() &&
                          m.status !== "ACHIEVED";
                        return (
                          <div key={m.id} className="card">
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginBottom: "0.75rem",
                              }}
                            >
                              <span
                                className={`badge ${STATUS_MEMO[m.status] || "badge-neutral"}`}
                              >
                                {m.status?.replace("_", " ")}
                              </span>
                              {overdue && (
                                <span
                                  className="badge badge-danger"
                                  style={{ fontSize: "0.6rem" }}
                                >
                                  OVERDUE
                                </span>
                              )}
                            </div>
                            <div
                              style={{
                                background: "var(--bg-surface)",
                                borderRadius: "var(--radius)",
                                padding: "0.65rem",
                                marginBottom: "0.75rem",
                                fontSize: "0.85rem",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  marginBottom: "0.25rem",
                                }}
                              >
                                <span
                                  style={{ color: "var(--text-secondary)" }}
                                >
                                  From:{" "}
                                  <strong
                                    style={{ color: "var(--text-primary)" }}
                                  >
                                    {m.startSurah} :{m.startAyah}
                                  </strong>
                                </span>
                                <span style={{ color: "var(--gold)" }}>→</span>
                                <span
                                  style={{ color: "var(--text-secondary)" }}
                                >
                                  To:{" "}
                                  <strong style={{ color: "var(--gold)" }}>
                                    {m.targetSurah} :{m.targetAyah}
                                  </strong>
                                </span>
                              </div>
                            </div>
                            {m.dueDate && (
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: overdue
                                    ? "var(--crimson)"
                                    : "var(--text-muted)",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                Due: {new Date(m.dueDate).toLocaleDateString()}{" "}
                                · Duration: {m.durationMonths} months
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
