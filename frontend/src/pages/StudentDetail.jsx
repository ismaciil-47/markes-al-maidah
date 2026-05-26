import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getStudentById,
  updateStudent,
  activeStudent,
  deActiveStudent,
  assignToClass,
  assignToHalaqa,
  linkParent,
  unLinkParent,
  getStudentParents,
  getStudentPayments,
  getStudentSubcisProgress,
  getStudentResults,
  getStudentAttendance,
  getAllClasses,
  getAllHalaqas,
  getAllParents,
} from "../api";
import Modal from "../components/Modal";
import { parseList } from "../api/helpers";
import { useToast, ToastContainer } from "../components/Toast";

const safe = (r) => parseList(r);
const safeObj = (r) => {
  const d = r?.data?.data ?? r?.data ?? r;
  return Array.isArray(d) ? null : d;
};

const InfoRow = ({ label, value, accent = false }) => (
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
        fontSize: "0.82rem",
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
        fontSize: "0.9rem",
        color: accent ? "var(--gold)" : "var(--text-primary)",
        fontWeight: accent ? 600 : 400,
      }}
    >
      {value || "—"}
    </span>
  </div>
);

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();

  const [student, setStudent] = useState(null);
  const [parents, setParents] = useState([]);
  const [payments, setPayments] = useState(null);
  const [subcis, setSubcis] = useState(null);
  const [results, setResults] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [classes, setClasses] = useState([]);
  const [halaqas, setHalaqas] = useState([]);
  const [allParents, setAllParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, pay, sub, res, att, cls, hal, par] =
        await Promise.allSettled([
          getStudentById(id),
          getStudentParents(id),
          getStudentPayments(id),
          getStudentSubcisProgress(id),
          getStudentResults(id),
          getStudentAttendance(id),
          getAllClasses(),
          getAllHalaqas(),
          getAllParents(),
        ]);
      setStudent(safeObj(s.value));
      setParents(safe(p.value));
      setPayments(p.value?.data ?? null);
      setSubcis(sub.value?.data ?? null);
      setResults(res.value?.data ?? null);
      setAttendance(att.value?.data ?? null);
      setClasses(safe(cls.value));
      setHalaqas(safe(hal.value));
      setAllParents(safe(par.value));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const handleToggleActive = async () => {
    try {
      if (student.active) await activeStudent(id);
      else await deActiveStudent(id);
      addToast(student.active ? "Deactivated" : "Activated");
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await updateStudent(id, {
        fullName: form.fullName || undefined,
        phone: form.phone || undefined,
        gender: form.gender,
      });
      addToast("Student updated");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleAssignClass = async () => {
    setSaving(true);
    try {
      await assignToClass(id, { classId: parseInt(form.classId) });
      addToast("Assigned to class");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleAssignHalaqa = async () => {
    setSaving(true);
    try {
      await assignToHalaqa(id, { halaqaId: parseInt(form.halaqaId) });
      addToast("Assigned to halaqa");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleLinkParent = async () => {
    setSaving(true);
    try {
      await linkParent(id, { parentId: parseInt(form.parentId) });
      addToast("Parent linked");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleUnlinkParent = async (parentId) => {
    if (!confirm("Remove this parent link?")) return;
    try {
      await unLinkParent(id, { parentId });
      addToast("Parent removed");
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handlePrint = () => {
    if (!student) return;
    const att = attendance?.data || [];
    const res = results?.data || [];
    const sub = subcis?.data || [];
    const presentCount = att.filter((a) => a.status === "PRESENT").length;
    const attRate = att.length
      ? Math.round((presentCount / att.length) * 100)
      : 0;
    const avgMark = res.length
      ? Math.round(res.reduce((s, r) => s + (r.marks || 0), 0) / res.length)
      : 0;

    const w = window.open("", "_blank", "width=860,height=700");
    w.document
      .write(`<!DOCTYPE html><html><head><title>Student Profile — ${student.user?.fullName}</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:'Georgia',serif;font-size:13px;color:#1a1a1a;background:white;padding:30px}
      .header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:16px;border-bottom:2px solid #c8a96e;margin-bottom:24px}
      .school{font-family:'Arial',sans-serif;font-size:20px;font-weight:700;color:#7a5c20;letter-spacing:0.15em}
      .sub{font-size:11px;color:#888;margin-top:3px}
      .student-header{display:flex;align-items:center;gap:16px;margin-bottom:24px;padding:16px;background:#faf8f5;border:1px solid #e8e0d0;border-radius:6px}
      .avatar-big{width:56px;height:56px;border-radius:50%;background:#f0e8d8;border:2px solid #c8a96e;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:#7a5c20;flex-shrink:0}
      .student-name{font-size:18px;font-weight:700;color:#1a1a1a}
      .student-meta{font-size:11px;color:#888;margin-top:4px}
      .badges{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
      .badge{display:inline-block;padding:2px 8px;border-radius:3px;font-size:10px;font-weight:600;letter-spacing:0.05em}
      .badge-success{background:#dcfce7;color:#166534}
      .badge-danger{background:#fee2e2;color:#991b1b}
      .badge-neutral{background:#f1f5f9;color:#475569}
      .badge-warning{background:#fef9c3;color:#854d0e}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}
      .info-box{border:1px solid #e8e0d0;border-radius:4px;padding:12px}
      .info-box h3{font-size:10px;letter-spacing:0.15em;text-transform:uppercase;color:#7a5c20;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #e8e0d0}
      .info-row{display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #f0e8d8}
      .info-row:last-child{border-bottom:none}
      .info-label{color:#888}
      .info-value{color:#1a1a1a;font-weight:500}
      .stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
      .stat{border:1px solid #e8e0d0;border-radius:4px;padding:10px;text-align:center}
      .stat-val{font-size:20px;font-weight:700;color:#7a5c20}
      .stat-lbl{font-size:10px;color:#888;text-transform:uppercase;letter-spacing:0.1em;margin-top:2px}
      table{width:100%;border-collapse:collapse;margin-bottom:16px;font-size:12px}
      th{background:#f5ede0;color:#7a5c20;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;padding:7px 8px;border-bottom:2px solid #c8a96e;text-align:left}
      td{padding:6px 8px;border-bottom:1px solid #e8e0d0}
      tr:nth-child(even){background:#faf8f5}
      .section-title{font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#7a5c20;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #e8e0d0}
      .progress{height:6px;background:#f0e8d8;border-radius:3px;overflow:hidden;margin-top:4px}
      .progress-fill{height:100%;background:#c8a96e;border-radius:3px}
      .footer{margin-top:30px;padding-top:12px;border-top:1px solid #e8e0d0;display:flex;justify-content:space-between;font-size:10px;color:#aaa}
      @media print{button{display:none!important}}
    </style></head><body>
    <div class="header">
      <div><div class="school">MARKIZ</div><div class="sub">Islamic School Management System</div></div>
      <div style="text-align:right;font-size:11px;color:#666">
        <strong>Student Profile</strong><br/>
        ${new Date().toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </div>
    </div>

    <div class="student-header">
      <div class="avatar-big">${(student.user?.fullName || "?")[0]}</div>
      <div>
        <div class="student-name">${student.user?.fullName || "—"}</div>
        <div class="student-meta">${student.user?.email || ""} ${student.user?.phone ? `• ${student.user.phone}` : ""}</div>
        <div class="badges">
          <span class="badge ${student.active ? "badge-success" : "badge-danger"}">${student.active ? "ACTIVE" : "INACTIVE"}</span>
          <span class="badge badge-neutral">${student.gender || "—"}</span>
          ${student.class?.name ? `<span class="badge badge-warning">${student.class.name}</span>` : ""}
          ${student.halaqa?.name ? `<span class="badge badge-warning">${student.halaqa.name}</span>` : ""}
        </div>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat"><div class="stat-val">${att.length}</div><div class="stat-lbl">Attendance Records</div></div>
      <div class="stat"><div class="stat-val" style="color:${attRate >= 80 ? "#166534" : attRate >= 60 ? "#854d0e" : "#991b1b"}">${attRate}%</div><div class="stat-lbl">Attendance Rate</div></div>
      <div class="stat"><div class="stat-val">${res.length}</div><div class="stat-lbl">Exams Taken</div></div>
      <div class="stat"><div class="stat-val" style="color:${avgMark >= 70 ? "#166534" : avgMark >= 50 ? "#854d0e" : "#991b1b"}">${avgMark || "—"}</div><div class="stat-lbl">Avg Score</div></div>
    </div>

    <div class="grid">
      <div class="info-box">
        <h3>Personal Information</h3>
        <div class="info-row"><span class="info-label">Student ID</span><span class="info-value">#${student.id}</span></div>
        <div class="info-row"><span class="info-label">Gender</span><span class="info-value">${student.gender || "—"}</span></div>
        <div class="info-row"><span class="info-label">Email</span><span class="info-value">${student.user?.email || "—"}</span></div>
        <div class="info-row"><span class="info-label">Phone</span><span class="info-value">${student.user?.phone || "—"}</span></div>
      </div>
      <div class="info-box">
        <h3>Academic Placement</h3>
        <div class="info-row"><span class="info-label">Class</span><span class="info-value">${student.class?.name || "Not Assigned"}</span></div>
        <div class="info-row"><span class="info-label">Halaqa</span><span class="info-value">${student.halaqa?.name || "Not Assigned"}</span></div>
        <div class="info-row"><span class="info-label">Status</span><span class="info-value">${student.active ? "Active" : "Inactive"}</span></div>
        <div class="info-row"><span class="info-label">Parents</span><span class="info-value">${parents.length}</span></div>
      </div>
    </div>

    ${
      res.length > 0
        ? `
    <div class="section-title">Exam Results</div>
    <table>
      <thead><tr><th>#</th><th>Exam</th><th>Marks</th><th>Grade</th></tr></thead>
      <tbody>
        ${res
          .map((r, i) => {
            const grade =
              r.marks >= 90
                ? "A+"
                : r.marks >= 80
                  ? "A"
                  : r.marks >= 70
                    ? "B"
                    : r.marks >= 60
                      ? "C"
                      : "F";
            return `<tr><td>${i + 1}</td><td>${r.exam?.name || `Exam #${r.examId}`}</td><td><strong>${r.marks}</strong></td><td>${grade}</td></tr>`;
          })
          .join("")}
      </tbody>
    </table>`
        : ""
    }

    ${
      att.length > 0
        ? `
    <div class="section-title">Recent Attendance (Last 20)</div>
    <table>
      <thead><tr><th>Date</th><th>Status</th></tr></thead>
      <tbody>
        ${att
          .slice(0, 20)
          .map(
            (a) =>
              `<tr><td>${new Date(a.date).toLocaleDateString()}</td><td><span class="badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}">${a.status}</span></td></tr>`,
          )
          .join("")}
      </tbody>
    </table>`
        : ""
    }

    ${
      sub.length > 0
        ? `
    <div class="section-title">Subcis Progress</div>
    <table>
      <thead><tr><th>Juz</th><th>Halaqa</th><th>Level</th><th>Status</th><th>Date</th></tr></thead>
      <tbody>
        ${sub
          .slice(0, 20)
          .map(
            (s) =>
              `<tr><td>${s.juz}</td><td>${s.halaqa?.name || "—"}</td><td>${s.level || "—"}</td><td>${s.status}</td><td>${new Date(s.date).toLocaleDateString()}</td></tr>`,
          )
          .join("")}
      </tbody>
    </table>`
        : ""
    }

    <div class="footer">
      <span>Markiz Islamic School — Confidential</span>
      <span>Printed: ${new Date().toLocaleString()}</span>
    </div>
    </body></html>`);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 600);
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
  if (!student)
    return (
      <div
        style={{
          padding: "2rem",
          textAlign: "center",
          color: "var(--text-muted)",
        }}
      >
        Student not found.{" "}
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/students")}
        >
          ← Back
        </button>
      </div>
    );

  const attData = attendance?.data || [];
  const resData = results?.data || [];
  const subData = subcis?.data || [];
  const payData = Array.isArray(payments?.payment)
    ? payments.payment
    : Array.isArray(payments)
      ? payments
      : [];
  const presentCount = attData.filter((a) => a.status === "PRESENT").length;
  const attRate = attData.length
    ? Math.round((presentCount / attData.length) * 100)
    : 0;
  const avgMark = resData.length
    ? Math.round(
        resData.reduce((s, r) => s + (r.marks || 0), 0) / resData.length,
      )
    : 0;
  const attColor =
    attRate >= 80
      ? "var(--teal)"
      : attRate >= 60
        ? "#f59e0b"
        : "var(--crimson)";

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "attendance", label: `Attendance (${attData.length})` },
    { key: "results", label: `Results (${resData.length})` },
    { key: "subcis", label: `Subcis (${subData.length})` },
    { key: "parents", label: `Parents (${parents.length})` },
    { key: "payments", label: "Payments" },
  ];

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            className="btn btn-secondary"
            onClick={() => navigate("/students")}
            style={{ padding: "0.4rem 0.85rem" }}
          >
            ← Back
          </button>
          <div>
            <h1 className="page-title" style={{ marginBottom: "0.1rem" }}>
              {student.user?.fullName}
            </h1>
            <div
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                fontFamily: "'Cinzel',serif",
              }}
            >
              Student #{student.id}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            className="btn btn-secondary"
            onClick={handlePrint}
            style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            <span>⎙</span> Print
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setForm({
                fullName: student.user?.fullName,
                phone: student.user?.phone,
                gender: student.gender,
              });
              setModal("edit");
            }}
          >
            Edit
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setForm({ classId: "" });
              setModal("assignClass");
            }}
          >
            Assign Class
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setForm({ halaqaId: "" });
              setModal("assignHalaqa");
            }}
          >
            Assign Halaqa
          </button>
          <button
            className={`btn ${student.active ? "btn-danger" : "btn-secondary"}`}
            onClick={handleToggleActive}
          >
            {student.active ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>

      {/* Profile header card */}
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
              width: 72,
              height: 72,
              borderRadius: "50%",
              background:
                student.gender === "FEMALE"
                  ? "rgba(244,114,182,0.15)"
                  : "rgba(96,165,250,0.15)",
              border: `2px solid ${student.gender === "FEMALE" ? "#f472b6" : "#60a5fa"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Cinzel',serif",
              fontSize: "1.8rem",
              color: student.gender === "FEMALE" ? "#f472b6" : "#60a5fa",
              flexShrink: 0,
            }}
          >
            {(student.user?.fullName || "?")[0]}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
                marginBottom: "0.4rem",
              }}
            >
              <span
                style={{
                  fontFamily: "'Cinzel',serif",
                  fontSize: "1.1rem",
                  color: "var(--text-primary)",
                }}
              >
                {student.user?.fullName}
              </span>
              <span
                className={`badge ${student.active ? "badge-success" : "badge-danger"}`}
              >
                {student.active ? "Active" : "Inactive"}
              </span>
              <span className="badge badge-neutral">{student.gender}</span>
            </div>
            <div
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.88rem",
                marginBottom: "0.5rem",
              }}
            >
              {student.user?.email}{" "}
              {student.user?.phone ? `• ${student.user.phone}` : ""}
            </div>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              {student.class?.name && (
                <span style={{ fontSize: "0.82rem", color: "var(--gold)" }}>
                  <b>Class:</b> {student.class.name}
                </span>
              )}
              {student.halaqa?.name && (
                <span style={{ fontSize: "0.82rem", color: "var(--teal)" }}>
                  <b>Halaqa:</b> {student.halaqa.name}
                </span>
              )}
            </div>
          </div>
          {/* Quick stats */}
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {[
              { l: "Attendance", v: `${attRate}%`, col: attColor },
              {
                l: "Avg Score",
                v: avgMark || "—",
                col: avgMark >= 70 ? "var(--teal)" : "#f59e0b",
              },
              { l: "Subcis", v: subData.length, col: "var(--gold)" },
            ].map(({ l, v, col }) => (
              <div
                key={l}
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
                    color: col,
                  }}
                >
                  {v}
                </div>
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "0.62rem",
                    color: "var(--text-muted)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: "1.5rem" }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab ${activeTab === t.key ? "active" : ""}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">Personal Info</div>
            <InfoRow label="Full Name" value={student.user?.fullName} accent />
            <InfoRow label="Email" value={student.user?.email} />
            <InfoRow label="Phone" value={student.user?.phone} />
            <InfoRow label="Gender" value={student.gender} />
            <InfoRow label="Student ID" value={`#${student.id}`} />
            <InfoRow
              label="Status"
              value={student.active ? "Active" : "Inactive"}
            />
          </div>
          <div className="card">
            <div className="card-header">Academic Placement</div>
            <InfoRow
              label="Class"
              value={student.class?.name || "Not assigned"}
            />
            <InfoRow
              label="Class Teacher"
              value={student.class?.teacher?.user?.fullName}
            />
            <InfoRow
              label="Halaqa"
              value={student.halaqa?.name || "Not assigned"}
            />
            <InfoRow
              label="Halaqa Teacher"
              value={student.halaqa?.teacher?.user?.fullName}
            />
            <InfoRow label="Parents" value={parents.length} />
          </div>
        </div>
      )}

      {/* Attendance */}
      {activeTab === "attendance" && (
        <div className="card" style={{ padding: 0 }}>
          {attData.length > 0 && (
            <div
              style={{
                padding: "1rem 1.5rem",
                background: "var(--bg-surface)",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                gap: "2rem",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1.5rem",
                    color: attColor,
                    fontWeight: 700,
                  }}
                >
                  {attRate}%
                </div>
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "0.65rem",
                    color: "var(--text-muted)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  Attendance Rate
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    height: 6,
                    background: "var(--bg-deep)",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${attRate}%`,
                      background: attColor,
                      borderRadius: 3,
                      transition: "width 0.4s",
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    marginTop: "0.3rem",
                  }}
                >
                  {presentCount} present / {attData.length - presentCount}{" "}
                  absent
                </div>
              </div>
            </div>
          )}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attData.length === 0 ? (
                  <tr>
                    <td colSpan={2}>
                      <div className="empty-state">
                        <div className="empty-state-text">
                          No attendance records
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  attData.map((a) => (
                    <tr key={a.id}>
                      <td>
                        {new Date(a.date).toLocaleDateString("en", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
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
      )}

      {/* Results */}
      {activeTab === "results" && (
        <div>
          {resData.length > 0 && (
            <div className="grid-3" style={{ marginBottom: "1.25rem" }}>
              {[
                {
                  l: "Avg Score",
                  v: avgMark,
                  col: avgMark >= 70 ? "var(--teal)" : "#f59e0b",
                },
                {
                  l: "Highest",
                  v: Math.max(...resData.map((r) => r.marks || 0)),
                  col: "var(--teal)",
                },
                {
                  l: "Lowest",
                  v: Math.min(...resData.map((r) => r.marks || 0)),
                  col: "var(--crimson)",
                },
              ].map(({ l, v, col }) => (
                <div key={l} className="stat-card">
                  <div className="stat-value" style={{ color: col }}>
                    {v}
                  </div>
                  <div className="stat-label">{l}</div>
                </div>
              ))}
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
                          <div className="empty-state-text">No results yet</div>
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
                                : "F";
                      const gc =
                        r.marks >= 70
                          ? "var(--teal)"
                          : r.marks >= 60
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

      {/* Subcis */}
      {activeTab === "subcis" && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Juz</th>
                  <th>Halaqa</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {subData.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-state-text">
                          No subcis records
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  subData.map((s, i) => (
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
      )}

      {/* Parents */}
      {activeTab === "parents" && (
        <div>
          <div
            style={{
              marginBottom: "1rem",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button
              className="btn btn-primary"
              onClick={() => {
                setForm({ parentId: "" });
                setModal("linkParent");
              }}
            >
              + Link Parent
            </button>
          </div>
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Parent</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {parents.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        <div className="empty-state">
                          <div className="empty-state-text">
                            No parents linked
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    parents.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.6rem",
                            }}
                          >
                            <div className="avatar">
                              {(p.parent?.user?.fullName || "?")[0]}
                            </div>
                            <span>{p.parent?.user?.fullName || "—"}</span>
                          </div>
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {p.parent?.user?.email || "—"}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {p.parent?.user?.phone || "—"}
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleUnlinkParent(p.parent?.id)}
                          >
                            Unlink
                          </button>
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

      {/* Payments */}
      {activeTab === "payments" && (
        <div>
          {payments?.summary && (
            <div className="grid-3" style={{ marginBottom: "1.25rem" }}>
              <div className="stat-card">
                <div className="stat-value" style={{ color: "var(--gold)" }}>
                  ${(payments.summary.totalAmount || 0).toLocaleString()}
                </div>
                <div className="stat-label">Total Amount</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: "var(--teal)" }}>
                  ${(payments.summary.paidAmount || 0).toLocaleString()}
                </div>
                <div className="stat-label">Paid</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: "var(--crimson)" }}>
                  ${(payments.summary.pendingAmount || 0).toLocaleString()}
                </div>
                <div className="stat-label">Pending</div>
              </div>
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
                  </tr>
                </thead>
                <tbody>
                  {payData.length === 0 ? (
                    <tr>
                      <td colSpan={3}>
                        <div className="empty-state">
                          <div className="empty-state-text">
                            No payment records
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    payData.map((p, i) => (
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
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {modal === "edit" && (
        <Modal
          title="Edit Student"
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? "Saving..." : "Update"}
              </button>
            </>
          }
        >
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
        </Modal>
      )}

      {modal === "assignClass" && (
        <Modal
          title="Assign to Class"
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAssignClass}
                disabled={saving || !form.classId}
              >
                {saving ? "Assigning..." : "Assign"}
              </button>
            </>
          }
        >
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.6rem 0.85rem",
              background: "var(--bg-surface)",
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              fontSize: "0.85rem",
              color: "var(--text-secondary)",
            }}
          >
            Current:{" "}
            <span style={{ color: "var(--gold)" }}>
              {student.class?.name || "None"}
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">New Class</label>
            <select
              className="form-select"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">— Choose —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}

      {modal === "assignHalaqa" && (
        <Modal
          title="Assign to Halaqa"
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAssignHalaqa}
                disabled={saving || !form.halaqaId}
              >
                {saving ? "Assigning..." : "Assign"}
              </button>
            </>
          }
        >
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.6rem 0.85rem",
              background: "var(--bg-surface)",
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              fontSize: "0.85rem",
              color: "var(--text-secondary)",
            }}
          >
            Current:{" "}
            <span style={{ color: "var(--gold)" }}>
              {student.halaqa?.name || "None"}
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">New Halaqa</label>
            <select
              className="form-select"
              value={form.halaqaId}
              onChange={(e) => setForm({ ...form, halaqaId: e.target.value })}
            >
              <option value="">— Choose —</option>
              {halaqas.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}

      {modal === "linkParent" && (
        <Modal
          title="Link Parent"
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleLinkParent}
                disabled={saving || !form.parentId}
              >
                {saving ? "Linking..." : "Link Parent"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Select Parent</label>
            <select
              className="form-select"
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
            >
              <option value="">— Choose Parent —</option>
              {allParents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.user?.fullName}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
