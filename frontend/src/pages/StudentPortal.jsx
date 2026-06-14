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

const InfoRow = ({ label, value, accent }) => (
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
    <span
      style={{
        fontSize: "0.88rem",
        color: accent ? "var(--gold)" : "var(--text-primary)",
      }}
    >
      {value || "—"}
    </span>
  </div>
);

const STATUS_MEMO = {
  PENDING: "badge-warning",
  IN_PROGRESS: "badge-neutral",
  ACHIEVED: "badge-success",
  FAILED: "badge-danger",
};

export default function StudentPortal() {
  const { user } = useAuth();
  const { toasts, addToast } = useToast();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [results, setResults] = useState(null);
  const [subcis, setSubcis] = useState(null);
  const [memorization, setMemorization] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [loaded, setLoaded] = useState({ profile: false });

  // Load profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await tFetch("/students/me/profile");
        setProfile(res.data || res);
        setLoaded((prev) => ({ ...prev, profile: true }));
      } catch (e) {
        addToast(e.message, "error");
      }
      setLoading(false);
    };
    loadProfile();
  }, []);

  // Lazy-load tab data on first visit
  // Backend response shape: { message, data: { data: [...], summary: {...} } }
  useEffect(() => {
    if (tab === "profile" || loaded[tab]) return;
    const loadTab = async () => {
      setTabLoading(true);
      try {
        if (tab === "attendance") {
          const res = await tFetch("/students/me/attendance");
          setAttendance({
            data: res.data?.data ?? [],
            summary: res.data?.summary ?? null,
          });
        } else if (tab === "results") {
          const res = await tFetch("/students/me/results");
          setResults({
            data: res.data?.data ?? [],
            summary: res.data?.summary ?? null,
          });
        } else if (tab === "subcis") {
          const res = await tFetch("/students/me/subcis");
          setSubcis({
            data: res.data?.data ?? [],
            summary: res.data?.summary ?? null,
          });
        } else if (tab === "memorization") {
          const res = await tFetch("/students/me/memorization");
          setMemorization({
            data: res.data?.data ?? [],
            summary: res.data?.summary ?? null,
          });
        } else if (tab === "schedule") {
          const res = await tFetch("/students/me/schedule");
          setSchedule({
            data: res.data?.data ?? [],
            summary: res.data?.summary ?? null,
          });
        }
        setLoaded((prev) => ({ ...prev, [tab]: true }));
      } catch (e) {
        addToast(e.message, "error");
        setLoaded((prev) => ({ ...prev, [tab]: true }));
      }
      setTabLoading(false);
    };
    loadTab();
  }, [tab]);

  const attData = Array.isArray(attendance?.data) ? attendance.data : [];
  const attSum = attendance?.summary || null;
  const resData = Array.isArray(results?.data) ? results.data : [];
  const resSum = results?.summary || null;
  const subcisData = Array.isArray(subcis?.data) ? subcis.data : [];
  const subcisSum = subcis?.summary || null;
  const memoData = Array.isArray(memorization?.data) ? memorization.data : [];
  const schedData = Array.isArray(schedule?.data) ? schedule.data : [];

  const attRate = attSum ? parseFloat(attSum.percentage) : 0;
  const attColor =
    attRate >= 80
      ? "var(--teal)"
      : attRate >= 60
        ? "#f59e0b"
        : "var(--crimson)";

  const TABS = [
    { key: "profile", label: "My Profile", icon: "◎" },
    { key: "attendance", label: "Attendance", icon: "✓" },
    { key: "results", label: "Exam Results", icon: "◈" },
    { key: "subcis", label: "Subcis", icon: "☽" },
    { key: "memorization", label: "Memorization", icon: "◉" },
    { key: "schedule", label: "Schedule", icon: "⊡" },
  ];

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

      {/* Header */}
      <div className="page-header">
        <div>
          <div
            style={{
              fontFamily: "'Noto Naskh Arabic',serif",
              fontSize: "1rem",
              color: "var(--gold-dim)",
              marginBottom: "0.2rem",
            }}
          >
            السلام عليكم
          </div>
          <h1 className="page-title">
            {profile?.user?.fullName || user?.fullName}
          </h1>
          <div
            style={{
              fontSize: "0.82rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            {profile?.class?.name
              ? `Class: ${profile.class.name}`
              : "No class assigned"}
            {profile?.halaqa?.name ? ` · Halaqa: ${profile.halaqa.name}` : ""}
          </div>
        </div>
        {/* Quick info badges */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {profile && (
            <>
              <span
                className={`badge ${profile.active ? "badge-success" : "badge-danger"}`}
              >
                {profile.active ? "Active" : "Inactive"}
              </span>
              <span className="badge badge-neutral">{profile.gender}</span>
              {profile.leaderOf && (
                <span className="badge badge-warning">Halaqa Leader</span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick stats bar */}
      {(attSum || resSum || subcisSum) && (
        <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
          {attSum && (
            <Stat
              label="Attendance Rate"
              value={`${attSum.percentage}%`}
              color={attColor}
            />
          )}
          {resSum && (
            <Stat
              label="Avg Score"
              value={resSum.average || "—"}
              color={resSum.average >= 70 ? "var(--teal)" : "#f59e0b"}
            />
          )}
          {resSum && (
            <Stat
              label="Overall Grade"
              value={resSum.grade || "—"}
              color="var(--gold)"
            />
          )}
          {subcisSum && (
            <Stat
              label="Subcis Sessions"
              value={subcisSum.totalSessions || 0}
              color="var(--teal)"
            />
          )}
        </div>
      )}

      {/* Tabs */}
      <div
        className="tabs"
        style={{ marginBottom: "1.5rem", overflowX: "auto" }}
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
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

      {tabLoading && tab !== "profile" ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spinner" />
        </div>
      ) : (
        <>
          {/* ── Profile ── */}
          {tab === "profile" && profile && (
            <div className="grid-2">
              <div className="card">
                <div className="card-header">Personal Information</div>
                <InfoRow
                  label="Full Name"
                  value={profile.user?.fullName}
                  accent
                />
                <InfoRow label="Email" value={profile.user?.email} />
                <InfoRow label="Phone" value={profile.user?.phone} />
                <InfoRow label="Gender" value={profile.gender} />
                <InfoRow label="Student ID" value={`#${profile.id}`} />
                <InfoRow
                  label="Status"
                  value={profile.active ? "Active" : "Inactive"}
                />
                {profile.user?.createdAt && (
                  <InfoRow
                    label="Enrolled"
                    value={new Date(profile.user.createdAt).toLocaleDateString(
                      "en",
                      { year: "numeric", month: "long", day: "numeric" },
                    )}
                  />
                )}
              </div>

              <div className="card">
                <div className="card-header">Academic Placement</div>
                <InfoRow
                  label="Class"
                  value={profile.class?.name || "Not assigned"}
                  accent
                />
                <InfoRow
                  label="Class Teacher"
                  value={profile.class?.teacher?.user?.fullName}
                />
                <InfoRow
                  label="Teacher Email"
                  value={profile.class?.teacher?.user?.email}
                />
                <InfoRow
                  label="Halaqa"
                  value={profile.halaqa?.name || "Not assigned"}
                />
                <InfoRow
                  label="Halaqa Teacher"
                  value={profile.halaqa?.teacher?.user?.fullName}
                />
                {profile.leaderOf && (
                  <InfoRow
                    label="Halaqa Leader Of"
                    value={profile.leaderOf.name}
                  />
                )}
                <InfoRow
                  label="Classmates"
                  value={profile.class?._count?.students || "—"}
                />
              </div>

              {/* Parents */}
              {profile.parents?.length > 0 && (
                <div className="card" style={{ gridColumn: "1/-1" }}>
                  <div className="card-header">My Parents / Guardians</div>
                  <div className="grid-2">
                    {profile.parents.map((sp) => (
                      <div
                        key={sp.parent?.id}
                        style={{
                          background: "var(--bg-surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "var(--radius)",
                          padding: "0.85rem 1rem",
                          display: "flex",
                          gap: "0.75rem",
                          alignItems: "center",
                        }}
                      >
                        <div
                          className="avatar"
                          style={{
                            background: "rgba(249,115,22,0.12)",
                            color: "#f97316",
                          }}
                        >
                          {(sp.parent?.user?.fullName || "?")[0]}
                        </div>
                        <div>
                          <div
                            style={{
                              fontWeight: 500,
                              color: "var(--text-primary)",
                            }}
                          >
                            {sp.parent?.user?.fullName}
                          </div>
                          <div
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {sp.parent?.user?.email}
                          </div>
                          <div
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {sp.parent?.user?.phone}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Attendance ── */}
          {tab === "attendance" && (
            <div>
              {attSum && (
                <div>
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
                  {/* Progress bar */}
                  <div className="card" style={{ marginBottom: "1.5rem" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                        }}
                      >
                        Attendance Rate
                      </span>
                      <span
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontWeight: 700,
                          color: attColor,
                        }}
                      >
                        {attSum.percentage}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 10,
                        background: "var(--bg-surface)",
                        borderRadius: 5,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${attRate}%`,
                          background: attColor,
                          borderRadius: 5,
                          transition: "width 0.5s",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "0.5rem",
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      <span>{attSum.present} days present</span>
                      <span>{attSum.absent} days absent</span>
                    </div>
                  </div>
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
                      {attData.length === 0 ? (
                        <tr>
                          <td colSpan={3}>
                            <div className="empty-state">
                              <div className="empty-state-text">
                                No attendance records yet
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        attData.map((a) => (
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

          {/* ── Results ── */}
          {tab === "results" && (
            <div>
              {resSum && (
                <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                  <Stat label="Exams Taken" value={resSum.totalExams} />
                  <Stat
                    label="Average"
                    value={resSum.average}
                    color={resSum.average >= 70 ? "var(--teal)" : "#f59e0b"}
                  />
                  <Stat
                    label="Highest"
                    value={resSum.highest}
                    color="var(--teal)"
                  />
                  <Stat
                    label="Grade"
                    value={resSum.grade}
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
                      {resData.length === 0 ? (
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
                        resData.map((r, i) => {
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
                              <td style={{ color: "var(--text-secondary)" }}>
                                {r.exam?.class?.name || "—"}
                              </td>
                              <td
                                style={{
                                  color: "var(--text-muted)",
                                  fontSize: "0.82rem",
                                }}
                              >
                                {r.exam?.date
                                  ? new Date(r.exam.date).toLocaleDateString()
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

          {/* ── Subcis ── */}
          {tab === "subcis" && (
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
              {subcisSum?.juzList?.length > 0 && (
                <div className="card" style={{ marginBottom: "1.5rem" }}>
                  <div className="card-header">Completed Juz</div>
                  <div
                    style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}
                  >
                    {subcisSum.juzList.map((j) => (
                      <span
                        key={j}
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.75rem",
                          padding: "0.25rem 0.75rem",
                          background: "rgba(45,212,196,0.12)",
                          border: "1px solid rgba(45,212,196,0.3)",
                          borderRadius: 3,
                          color: "var(--teal)",
                        }}
                      >
                        {j}
                      </span>
                    ))}
                  </div>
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
                      {subcisData.length === 0 ? (
                        <tr>
                          <td colSpan={7}>
                            <div className="empty-state">
                              <div className="empty-state-icon">☽</div>
                              <div className="empty-state-text">
                                No subcis records yet
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        subcisData.map((s, i) => (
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
                                <span style={{ color: "var(--text-muted)" }}>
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

          {/* ── Memorization ── */}
          {tab === "memorization" && (
            <div>
              <div className="grid-2">
                {memoData.length === 0 ? (
                  <div style={{ gridColumn: "1/-1" }}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◉</div>
                      <div className="empty-state-text">
                        No memorization targets yet
                      </div>
                    </div>
                  </div>
                ) : (
                  memoData.map((m) => {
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
                            padding: "0.75rem",
                            marginBottom: "0.75rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              fontSize: "0.85rem",
                            }}
                          >
                            <span style={{ color: "var(--text-secondary)" }}>
                              From:{" "}
                              <strong style={{ color: "var(--text-primary)" }}>
                                {m.startSurah} :{m.startAyah}
                              </strong>
                            </span>
                            <span style={{ color: "var(--gold)" }}>→</span>
                            <span style={{ color: "var(--text-secondary)" }}>
                              To:{" "}
                              <strong style={{ color: "var(--gold)" }}>
                                {m.targetSurah} :{m.targetAyah}
                              </strong>
                            </span>
                          </div>
                        </div>
                        {m.currentSurah && (
                          <div
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--teal)",
                              marginBottom: "0.5rem",
                            }}
                          >
                            Current progress: {m.currentSurah} :{m.currentAyah}
                          </div>
                        )}
                        {m.dueDate && (
                          <div
                            style={{
                              fontSize: "0.75rem",
                              color: overdue
                                ? "var(--crimson)"
                                : "var(--text-muted)",
                            }}
                          >
                            Due: {new Date(m.dueDate).toLocaleDateString()} ·{" "}
                            {m.durationMonths} months
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ── Schedule ── */}
          {tab === "schedule" && (
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject</th>
                      <th>Class</th>
                      <th>Teacher</th>
                      <th>Start</th>
                      <th>End</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedData.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <div className="empty-state-icon">⊡</div>
                            <div className="empty-state-text">
                              No schedule for your class yet
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      schedData.map((s, i) => (
                        <tr key={s.id}>
                          <td
                            style={{
                              color: "var(--text-muted)",
                              fontSize: "0.82rem",
                            }}
                          >
                            {i + 1}
                          </td>
                          <td style={{ color: "var(--gold)", fontWeight: 500 }}>
                            {s.subject}
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {s.class?.name || "—"}
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {s.teacher?.user?.fullName || "—"}
                          </td>
                          <td
                            style={{
                              color: "var(--teal)",
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.8rem",
                            }}
                          >
                            {new Date(s.startTime).toLocaleString()}
                          </td>
                          <td
                            style={{
                              color: "var(--text-muted)",
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.8rem",
                            }}
                          >
                            {new Date(s.endTime).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
