import { parseList } from "../api/helpers";
import { useState, useEffect } from "react";
import {
  getAllPayments,
  getPaymentsReport,
  getPaidClass,
  getUnpaidClass,
  getAllTeachers,
  getTeacherSalaryHistory,
  getAllHalaqas,
  getHalaqaSubcisProgress,
  getSubcisHistory,
  getAllStudents,
  getAllClasses,
  getClassAttendanceReport,
  getClassResultsSummary,
} from "../api";
import { useToast, ToastContainer } from "../components/Toast";
import PrintButton from "../components/PrintButton";

const TABS = [
  { key: "payments", label: "Payments", icon: "◇" },
  { key: "salary", label: "Salaries", icon: "✦" },
  { key: "halaqa", label: "Halaqa", icon: "◉" },
  { key: "subcis", label: "Subcis", icon: "☽" },
  { key: "attendance", label: "Attendance", icon: "✓" },
  { key: "exams", label: "Exams", icon: "◈" },
];

const Stat = ({ label, value, color = "#c8a96e" }) => (
  <div className="stat-card">
    <div className="stat-value" style={{ color, fontSize: "1.5rem" }}>
      {value}
    </div>
    <div className="stat-label">{label}</div>
    <div
      className="separator"
      style={{ background: `linear-gradient(90deg,${color},transparent)` }}
    />
  </div>
);

const SectionTitle = ({ children }) => (
  <div
    style={{
      fontFamily: "'Cinzel',serif",
      fontSize: "0.75rem",
      letterSpacing: "0.15em",
      textTransform: "uppercase",
      color: "var(--gold)",
      padding: "0.85rem 1.5rem",
      borderBottom: "1px solid var(--border)",
      background: "var(--bg-surface)",
    }}
  >
    {children}
  </div>
);

const Bar = ({ value, max, color = "var(--teal)" }) => {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      style={{
        height: 4,
        background: "var(--bg-surface)",
        borderRadius: 2,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          background: color,
          borderRadius: 2,
          transition: "width 0.4s",
        }}
      />
    </div>
  );
};

// ─── Payment Report ────────────────────────────────────────────────────────────
function PaymentReport() {
  const [payments, setPayments] = useState([]);
  const [unpaid, setUnpaid] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    Promise.allSettled([getAllPayments(), getUnpaidClass()])
      .then(([p, u]) => {
        const safe = (r) => parseList(r.value);
        setPayments(safe(p));
        setUnpaid(safe(u));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  const total = payments.reduce((s, p) => s + (p.totalAmount || 0), 0);
  const paid = payments
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + (p.totalAmount || 0), 0);
  const partial = payments
    .filter((p) => p.status === "PARTIAL")
    .reduce((s, p) => s + (p.totalAmount || 0), 0);
  const pending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((s, p) => s + (p.totalAmount || 0), 0);

  return (
    <div className="printable-report">
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        <Stat
          label="Total Revenue"
          value={`$${total.toLocaleString()}`}
          color="var(--gold)"
        />
        <Stat
          label="Collected"
          value={`$${paid.toLocaleString()}`}
          color="var(--teal)"
        />
        <Stat
          label="Partial"
          value={`$${partial.toLocaleString()}`}
          color="#f59e0b"
        />
        <Stat
          label="Pending"
          value={`$${pending.toLocaleString()}`}
          color="var(--crimson)"
        />
      </div>

      <div className="grid-2" style={{ marginBottom: "1.5rem" }}>
        <div className="card">
          <div className="card-header">Status Breakdown</div>
          {[
            {
              l: "Paid",
              c: payments.filter((p) => p.status === "PAID").length,
              col: "var(--teal)",
            },
            {
              l: "Partial",
              c: payments.filter((p) => p.status === "PARTIAL").length,
              col: "#f59e0b",
            },
            {
              l: "Pending",
              c: payments.filter((p) => p.status === "PENDING").length,
              col: "var(--crimson)",
            },
          ].map(({ l, c, col }) => {
            const pct = payments.length
              ? Math.round((c / payments.length) * 100)
              : 0;
            return (
              <div key={l} style={{ marginBottom: "0.75rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.3rem",
                    fontSize: "0.85rem",
                  }}
                >
                  <span style={{ color: "var(--text-secondary)" }}>{l}</span>
                  <span style={{ color: col, fontFamily: "'Cinzel',serif" }}>
                    {c} ({pct}%)
                  </span>
                </div>
                <Bar value={c} max={payments.length} color={col} />
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header">Unpaid Classes ({unpaid.length})</div>
          {unpaid.length === 0 ? (
            <p style={{ color: "var(--teal)", fontSize: "0.9rem" }}>
              ✓ All classes up to date
            </p>
          ) : (
            unpaid.slice(0, 8).map((c, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0.35rem 0",
                  borderBottom: "1px solid var(--border)",
                  fontSize: "0.85rem",
                }}
              >
                <span>{c.name || `Class ${c.id}`}</span>
                <span className="badge badge-danger">Unpaid</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>All Payments ({payments.length})</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {["#", "Parent", "Amount", "Status", "Date"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-text">No payments</div>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((p, i) => (
                  <tr key={p.id}>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {i + 1}
                    </td>
                    <td>
                      {p.parent?.user?.fullName || `Parent #${p.parentId}`}
                    </td>
                    <td
                      style={{
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                        fontWeight: 600,
                      }}
                    >
                      ${p.totalAmount?.toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`badge ${p.status === "PAID" ? "badge-success" : p.status === "PARTIAL" ? "badge-warning" : "badge-danger"}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {p.date ? new Date(p.date).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Salary Report ─────────────────────────────────────────────────────────────
function SalaryReport() {
  const [teachers, setTeachers] = useState([]);
  const [salaryMap, setSalaryMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllTeachers()
      .then(async (res) => {
        const list = parseList(res);
        const arr = Array.isArray(list) ? list : [];
        setTeachers(arr);
        const map = {};
        await Promise.allSettled(
          arr.map(async (t) => {
            const r = await getTeacherSalaryHistory(t.id);
            map[t.id] = parseList(r);
          }),
        );
        setSalaryMap(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  const all = Object.values(salaryMap).flat();
  const totalBilled = all.reduce((s, x) => s + (x.totalSalary || 0), 0);
  const totalPaid = all.reduce((s, x) => s + (x.paidAmount || 0), 0);

  return (
    <div className="printable-report">
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Teachers" value={teachers.length} color="var(--teal)" />
        <Stat
          label="Total Billed"
          value={`$${totalBilled.toLocaleString()}`}
          color="var(--gold)"
        />
        <Stat
          label="Total Paid"
          value={`$${totalPaid.toLocaleString()}`}
          color="var(--teal)"
        />
        <Stat
          label="Outstanding"
          value={`$${(totalBilled - totalPaid).toLocaleString()}`}
          color="var(--crimson)"
        />
      </div>
      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>Teacher Salary Summary</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {[
                  "#",
                  "Teacher",
                  "Base/mo",
                  "Total Billed",
                  "Total Paid",
                  "Outstanding",
                  "Unpaid Months",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teachers.map((t, i) => {
                const sals = salaryMap[t.id] || [];
                const billed = sals.reduce(
                  (s, x) => s + (x.totalSalary || 0),
                  0,
                );
                const paid = sals.reduce((s, x) => s + (x.paidAmount || 0), 0);
                const unpaid = sals.filter((s) => s.status !== "PAID").length;
                return (
                  <tr key={t.id}>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {i + 1}
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.6rem",
                        }}
                      >
                        <div className="avatar">
                          {(t.user?.fullName || "?")[0]}
                        </div>
                        <span>{t.user?.fullName || "—"}</span>
                      </div>
                    </td>
                    <td
                      style={{
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                      }}
                    >
                      ${t.salary?.toLocaleString()}
                    </td>
                    <td style={{ fontFamily: "'Cinzel',serif" }}>
                      ${billed.toLocaleString()}
                    </td>
                    <td
                      style={{
                        color: "var(--teal)",
                        fontFamily: "'Cinzel',serif",
                      }}
                    >
                      ${paid.toLocaleString()}
                    </td>
                    <td
                      style={{
                        color:
                          billed - paid > 0 ? "var(--crimson)" : "var(--teal)",
                        fontFamily: "'Cinzel',serif",
                      }}
                    >
                      ${(billed - paid).toLocaleString()}
                    </td>
                    <td>
                      {unpaid > 0 ? (
                        <span className="badge badge-danger">{unpaid} mo</span>
                      ) : (
                        <span className="badge badge-success">Clear</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Halaqa Report ─────────────────────────────────────────────────────────────
function HalaqaReport() {
  const [halaqas, setHalaqas] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllHalaqas()
      .then(async (res) => {
        const list = parseList(res);
        setHalaqas(Array.isArray(list) ? list : []);
        const prog = {};
        await Promise.allSettled(
          list.map(async (h) => {
            const r = await getHalaqaSubcisProgress(h.id);
            prog[h.id] = parseList(r);
          }),
        );
        setProgress(prog);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  return (
    <div className="printable-report">
      <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Total Halaqas" value={halaqas.length} />
        <Stat
          label="With Leader"
          value={halaqas.filter((h) => h.leaderId).length}
          color="var(--teal)"
        />
        <Stat
          label="Total Students"
          value={halaqas.reduce(
            (s, h) => s + (h._count?.students ?? h.students?.length ?? 0),
            0,
          )}
          color="#a78bfa"
        />
      </div>
      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>Halaqa Performance Overview</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {[
                  "#",
                  "Halaqa",
                  "Teacher",
                  "Class",
                  "Students",
                  "Leader",
                  "Sessions",
                  "Good",
                  "Avg",
                  "Bad",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {halaqas.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <div className="empty-state">
                      <div className="empty-state-text">No halaqas found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                halaqas.map((h, i) => {
                  // Halkan ayaan xogta ka soo saaraynaa. Waxaan ku darnay '|| []' si aanu error u dhicin
                  const prog = progress[h.id] || [];

                  // Debug: Haddii aadan arkayn wax, fadlan console-ka fiiri xogtan
                  // console.log(`Halaqa ${h.name} progress:`, prog);

                  // Waxaan u beddelaynaa .toUpperCase() si aysan dhibaato u keenin "Good" vs "GOOD"
                  const good = prog.filter(
                    (s) => (s.level || "").toUpperCase() === "GOOD",
                  ).length;
                  const avg = prog.filter(
                    (s) => (s.level || "").toUpperCase() === "AVERAGE",
                  ).length;
                  const bad = prog.filter(
                    (s) => (s.level || "").toUpperCase() === "BAD",
                  ).length;

                  return (
                    <tr key={h.id}>
                      <td
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.82rem",
                        }}
                      >
                        {i + 1}
                      </td>
                      <td style={{ color: "var(--gold)", fontWeight: 500 }}>
                        {h.name}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>
                        {h.teacher?.user?.fullName || "—"}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>
                        {h.class?.name || "—"}
                      </td>
                      <td>{h._count?.students ?? h.students?.length ?? 0}</td>
                      <td>
                        {h.leader?.user?.fullName ? (
                          <span className="badge badge-success">
                            {h.leader.user.fullName}
                          </span>
                        ) : (
                          <span className="badge badge-neutral">None</span>
                        )}
                      </td>
                      <td
                        style={{
                          fontFamily: "'Cinzel',serif",
                          color: "var(--gold)",
                        }}
                      >
                        {prog.length}
                      </td>
                      <td>
                        <span className="badge badge-success">{good}</span>
                      </td>
                      <td>
                        <span className="badge badge-warning">{avg}</span>
                      </td>
                      <td>
                        <span className="badge badge-danger">{bad}</span>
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
  );
}

// ─── Subcis Report ─────────────────────────────────────────────────────────────
function SubcisReport() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSubcisHistory();

        const raw = res?.data?.data || res?.data || res;

        const list = Array.isArray(raw) ? raw : parseList(raw);

        setHistory(list || []);
      } catch (err) {
        console.error("Subcis error:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  const good = history.filter((s) => s.level === "GOOD").length;
  const avg = history.filter((s) => s.level === "AVERAGE").length;
  const bad = history.filter((s) => s.level === "BAD").length;
  const noLevel = history.filter((s) => !s.level).length;

  return (
    <div className="printable-report">
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Total Sessions" value={history.length} />
        <Stat label="Good" value={good} color="var(--teal)" />
        <Stat label="Average" value={avg} color="#f59e0b" />
        <Stat label="Bad" value={bad} color="var(--crimson)" />
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-header">Level Distribution</div>
        {[
          { l: "Good", c: good, col: "var(--teal)" },
          { l: "Average", c: avg, col: "#f59e0b" },
          { l: "Bad", c: bad, col: "var(--crimson)" },
          { l: "No Level", c: noLevel, col: "var(--text-muted)" },
        ].map(({ l, c, col }) => {
          const pct = history.length
            ? Math.round((c / history.length) * 100)
            : 0;
          return (
            <div key={l} style={{ marginBottom: "0.75rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.3rem",
                  fontSize: "0.85rem",
                }}
              >
                <span style={{ color: "var(--text-secondary)" }}>{l}</span>
                <span style={{ color: col }}>
                  {c} ({pct}%)
                </span>
              </div>
              <Bar value={c} max={history.length} color={col} />
            </div>
          );
        })}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>Subcis History (Recent 100)</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {[
                  "#",
                  "Student",
                  "Halaqa",
                  "Juz",
                  "Level",
                  "Status",
                  "Date",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-text">No history</div>
                    </div>
                  </td>
                </tr>
              ) : (
                history.slice(0, 100).map((s, i) => (
                  <tr key={s.id}>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {i + 1}
                    </td>
                    <td>{s.student?.user?.fullName || "—"}</td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {s.halaqa?.name || "—"}
                    </td>
                    <td
                      style={{
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                        fontSize: "0.82rem",
                      }}
                    >
                      {s.juz}
                    </td>
                    <td>
                      {s.level ? (
                        <span
                          className={`badge ${s.level === "GOOD" ? "badge-success" : s.level === "AVERAGE" ? "badge-warning" : "badge-danger"}`}
                        >
                          {s.level}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>—</span>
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
                      {new Date(s.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Attendance Report ─────────────────────────────────────────────────────────
function AttendanceReport() {
  const [classes, setClasses] = useState([]);
  const [reps, setReps] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllClasses()
      .then(async (res) => {
        const list = parseList(res);
        setClasses(Array.isArray(list) ? list : []);
        const r = {};
        await Promise.allSettled(
          list.map(async (c) => {
            const x = await getClassAttendanceReport(c.id);
            r[c.id] = parseList(x);
          }),
        );
        setReps(r);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  const allRecs = Object.values(reps).flat();
  const totalPresent = allRecs.filter((r) => r.status === "PRESENT").length;
  const totalAbsent = allRecs.filter((r) => r.status === "ABSENT").length;
  const overallRate = allRecs.length
    ? Math.round((totalPresent / allRecs.length) * 100)
    : 0;

  return (
    <div className="printable-report">
      <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Total Records" value={allRecs.length} />
        <Stat
          label="Overall Present"
          value={`${overallRate}%`}
          color={
            overallRate >= 75
              ? "var(--teal)"
              : overallRate >= 50
                ? "#f59e0b"
                : "var(--crimson)"
          }
        />
        <Stat label="Total Absent" value={totalAbsent} color="var(--crimson)" />
      </div>
      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>Attendance by Class</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {["Class", "Teacher", "Total", "Present", "Absent", "Rate"].map(
                  (h) => (
                    <th key={h}>{h}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {classes.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-text">No classes</div>
                    </div>
                  </td>
                </tr>
              ) : (
                classes.map((c) => {
                  const r = reps[c.id] || [];
                  const present = r.filter(
                    (x) => x.status === "PRESENT",
                  ).length;
                  const absent = r.filter((x) => x.status === "ABSENT").length;
                  const rate = r.length
                    ? Math.round((present / r.length) * 100)
                    : 0;
                  const col =
                    rate >= 75
                      ? "var(--teal)"
                      : rate >= 50
                        ? "#f59e0b"
                        : "var(--crimson)";
                  return (
                    <tr key={c.id}>
                      <td style={{ color: "var(--gold)", fontWeight: 500 }}>
                        {c.name}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>
                        {c.teacher?.user?.fullName || "—"}
                      </td>
                      <td>{r.length}</td>
                      <td>
                        <span className="badge badge-success">{present}</span>
                      </td>
                      <td>
                        <span className="badge badge-danger">{absent}</span>
                      </td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                          }}
                        >
                          <div style={{ width: 60 }}>
                            <Bar value={present} max={r.length} color={col} />
                          </div>
                          <span
                            style={{
                              color: col,
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.82rem",
                            }}
                          >
                            {rate}%
                          </span>
                        </div>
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
  );
}

// ─── Exam Report ───────────────────────────────────────────────────────────────
function ExamReport() {
  const [classes, setClasses] = useState([]);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllClasses()
      .then(async (res) => {
        const list = parseList(res);
        setClasses(Array.isArray(list) ? list : []);
        const r = {};
        await Promise.allSettled(
          list.map(async (c) => {
            const x = await getClassResultsSummary(c.id);
            r[c.id] = parseList(x);
          }),
        );
        setResults(r);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <span className="spinner" />
      </div>
    );

  const allMarks = Object.values(results)
    .flat()
    .map((r) => r.marks || 0)
    .filter((m) => m > 0);
  const schoolAvg = allMarks.length
    ? Math.round(allMarks.reduce((s, m) => s + m, 0) / allMarks.length)
    : 0;
  const passRate = allMarks.length
    ? Math.round(
        (allMarks.filter((m) => m >= 50).length / allMarks.length) * 100,
      )
    : 0;

  return (
    <div className="printable-report">
      <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Total Results" value={allMarks.length} />
        <Stat
          label="School Average"
          value={`${schoolAvg}%`}
          color={schoolAvg >= 70 ? "var(--teal)" : "#f59e0b"}
        />
        <Stat
          label="Pass Rate"
          value={`${passRate}%`}
          color={passRate >= 70 ? "var(--teal)" : "var(--crimson)"}
        />
      </div>
      <div className="card" style={{ padding: 0 }}>
        <SectionTitle>Exam Results by Class</SectionTitle>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {[
                  "Class",
                  "Total Results",
                  "Avg Score",
                  "Highest",
                  "Lowest",
                  "Pass Rate",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => {
                const recs = results[c.id] || [];
                const marks = recs
                  .map((r) => r.marks || 0)
                  .filter((m) => m > 0);
                const avg = marks.length
                  ? Math.round(marks.reduce((s, m) => s + m, 0) / marks.length)
                  : 0;
                const high = marks.length ? Math.max(...marks) : 0;
                const low = marks.length ? Math.min(...marks) : 0;
                const pass = marks.length
                  ? Math.round(
                      (marks.filter((m) => m >= 50).length / marks.length) *
                        100,
                    )
                  : 0;
                return (
                  <tr key={c.id}>
                    <td style={{ color: "var(--gold)", fontWeight: 500 }}>
                      {c.name}
                    </td>
                    <td>{recs.length}</td>
                    <td
                      style={{
                        color:
                          avg >= 70
                            ? "var(--teal)"
                            : avg >= 50
                              ? "#f59e0b"
                              : "var(--crimson)",
                        fontFamily: "'Cinzel',serif",
                        fontWeight: 600,
                      }}
                    >
                      {avg || "—"}
                    </td>
                    <td
                      style={{
                        color: "var(--teal)",
                        fontFamily: "'Cinzel',serif",
                      }}
                    >
                      {high || "—"}
                    </td>
                    <td
                      style={{
                        color: "var(--crimson)",
                        fontFamily: "'Cinzel',serif",
                      }}
                    >
                      {low || "—"}
                    </td>
                    <td>
                      <span
                        className={`badge ${pass >= 70 ? "badge-success" : pass >= 50 ? "badge-warning" : "badge-danger"}`}
                      >
                        {pass}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Main Reports Page ─────────────────────────────────────────────────────────
export default function Reports() {
  const [activeTab, setActiveTab] = useState("payments");
  const { toasts } = useToast();

  const TAB_TITLES = {
    payments: "Payment Report",
    salary: "Salary Report",
    halaqa: "Halaqa Report",
    subcis: "Subcis Report",
    attendance: "Attendance Report",
    exams: "Exam Results Report",
  };

  const tabComponents = {
    payments: <PaymentReport />,
    salary: <SalaryReport />,
    halaqa: <HalaqaReport />,
    subcis: <SubcisReport />,
    attendance: <AttendanceReport />,
    exams: <ExamReport />,
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              color: "var(--text-muted)",
              fontSize: "0.78rem",
              fontFamily: "'Cinzel',serif",
              letterSpacing: "0.05em",
            }}
          >
            {new Date().toLocaleDateString("en", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
          <PrintButton title={TAB_TITLES[activeTab]} />
        </div>
      </div>

      {/* Tab bar */}
      <div
        style={{
          display: "flex",
          gap: 0,
          marginBottom: "1.5rem",
          borderBottom: "1px solid var(--border)",
          overflowX: "auto",
        }}
      >
        {TABS.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              padding: "0.75rem 1.25rem",
              background: "none",
              border: "none",
              borderBottom:
                activeTab === key
                  ? "2px solid var(--gold)"
                  : "2px solid transparent",
              color: activeTab === key ? "var(--gold)" : "var(--text-muted)",
              cursor: "pointer",
              fontFamily: "'Cinzel',serif",
              fontSize: "0.72rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              transition: "all 0.15s",
              marginBottom: "-1px",
              whiteSpace: "nowrap",
            }}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {tabComponents[activeTab]}
    </div>
  );
}
