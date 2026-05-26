import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getTeacherById,
  updateTeacher,
  activeTeacher,
  deActiveTeacher,
  getTeacherClasses,
  getTeacherHalaqa,
  getTeacherSchedule,
  getTeacherSalaryHistory,
  getTeacherAttendanceHistory,
  getStudentsOfTeacher,
  createSalary,
  markAttendanceTeacher,
} from "../api";
import Modal from "../components/Modal";
import { parseList } from "../api/helpers";
import { useToast, ToastContainer } from "../components/Toast";

const SAL_COL = {
  PAID: "badge-success",
  PARTIAL: "badge-warning",
  UNPAID: "badge-danger",
};
const SAL_BAR = {
  PAID: "var(--teal)",
  PARTIAL: "#f59e0b",
  UNPAID: "var(--crimson)",
};

export default function TeacherDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();

  const [teacher, setTeacher] = useState(null);
  const [tClasses, setTClasses] = useState([]);
  const [tHalaqas, setTHalaqas] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [tAtt, setTAtt] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const safe = (r) => parseList(r.value);
  const safeObj = (r) => {
    const d = r.value?.data?.data ?? r.value?.data ?? r.value;
    return Array.isArray(d) ? null : d;
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [t, cl, hl, sc, sal, att, stu] = await Promise.allSettled([
        getTeacherById(id),
        getTeacherClasses(id),
        getTeacherHalaqa(id),
        getTeacherSchedule(id),
        getTeacherSalaryHistory(id),
        getTeacherAttendanceHistory(id),
        getStudentsOfTeacher(id),
      ]);
      setTeacher(safeObj(t));
      setTClasses(safe(cl));
      setTHalaqas(safe(hl));
      setSchedule(safe(sc));
      // salary history returns { data: [...], summary: {...} }
      const salPayload = sal.value?.data ?? sal.value ?? {};
      setSalaries(
        Array.isArray(salPayload) ? salPayload : (salPayload.data ?? []),
      );
      setTAtt(safe(att));
      setStudents(safe(stu));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await updateTeacher(id, { salary: parseFloat(form.salary) });
      addToast("Teacher updated");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleToggle = async () => {
    try {
      if (teacher?.user?.isActive !== false) await deActiveTeacher(id);
      else await activeTeacher(id);
      addToast("Status updated");
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleCreateSalary = async () => {
    if (!form.totalSalary || !form.month)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createSalary({
        teacherId: parseInt(id),
        totalSalary: parseFloat(form.totalSalary),
        paidAmount: parseFloat(form.paidAmount) || 0,
        month: new Date(form.month + "-01").toISOString(),
      });
      addToast("Salary record created — teacher notified");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleMarkAttendance = async () => {
    setSaving(true);
    try {
      await markAttendanceTeacher({
        teacherId: parseInt(id),
        date: new Date(form.date).toISOString(),
        status: form.status,
      });
      addToast("Attendance marked");
      setModal(null);
      loadAll();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handlePrint = () => {
    if (!teacher) return;
    const u = teacher.user || {};
    const presentDays = tAtt.filter((a) => a.status === "PRESENT").length;
    const attRate = tAtt.length
      ? Math.round((presentDays / tAtt.length) * 100)
      : 0;
    const totalBilled = salaries.reduce((s, x) => s + (x.totalSalary || 0), 0);
    const totalPaid = salaries.reduce((s, x) => s + (x.paidAmount || 0), 0);

    const w = window.open("", "_blank", "width=860,height=700");
    w.document
      .write(`<!DOCTYPE html><html><head><title>Teacher Profile — ${u.fullName}</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:'Georgia',serif;font-size:13px;color:#1a1a1a;background:white;padding:30px}
      .header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:16px;border-bottom:2px solid #2dd4c4;margin-bottom:24px}
      .school{font-size:20px;font-weight:700;color:#1a7a72;letter-spacing:0.15em}
      .teacher-header{display:flex;align-items:center;gap:16px;margin-bottom:24px;padding:16px;background:#f0fdfb;border:1px solid #a7f3d0;border-radius:6px}
      .av{width:56px;height:56px;border-radius:50%;background:#d1fae5;border:2px solid #2dd4c4;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:#1a7a72;flex-shrink:0}
      .name{font-size:18px;font-weight:700}
      .badge{display:inline-block;padding:2px 8px;border-radius:3px;font-size:10px;font-weight:600}
      .badge-success{background:#dcfce7;color:#166534}
      .badge-danger{background:#fee2e2;color:#991b1b}
      .badge-warning{background:#fef9c3;color:#854d0e}
      .badge-neutral{background:#f1f5f9;color:#475569}
      .stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
      .stat{border:1px solid #e2e8f0;border-radius:4px;padding:10px;text-align:center}
      .sv{font-size:20px;font-weight:700;color:#1a7a72}
      .sl{font-size:10px;color:#888;text-transform:uppercase;letter-spacing:0.1em;margin-top:2px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}
      .info-box{border:1px solid #e2e8f0;border-radius:4px;padding:12px}
      .info-box h3{font-size:10px;letter-spacing:0.15em;text-transform:uppercase;color:#1a7a72;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #e2e8f0}
      .row{display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #f0fdfb}
      .lbl{color:#888} .val{font-weight:500}
      .sec{font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#1a7a72;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #e2e8f0}
      table{width:100%;border-collapse:collapse;margin-bottom:16px;font-size:12px}
      th{background:#f0fdfb;color:#1a7a72;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;padding:7px 8px;border-bottom:2px solid #2dd4c4;text-align:left}
      td{padding:6px 8px;border-bottom:1px solid #e2e8f0}
      tr:nth-child(even){background:#f8fffe}
      .pbar{height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden;margin-top:4px}
      .pfill{height:100%;background:#2dd4c4;border-radius:3px}
      .footer{margin-top:30px;padding-top:12px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10px;color:#aaa}
      @media print{button{display:none!important}}
    </style></head><body>
    <div class="header">
      <div><div class="school">MARKIZ</div><div style="font-size:11px;color:#888">Islamic School Management System</div></div>
      <div style="text-align:right;font-size:11px;color:#666"><strong>Teacher Profile</strong><br/>${new Date().toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
    </div>
    <div class="teacher-header">
      <div class="av">${(u.fullName || "?")[0]}</div>
      <div>
        <div class="name">${u.fullName || "—"}</div>
        <div style="font-size:11px;color:#666;margin:4px 0">${u.email || ""} ${u.phone ? `• ${u.phone}` : ""}</div>
        <span class="badge ${u.isActive !== false ? "badge-success" : "badge-danger"}">${u.isActive !== false ? "ACTIVE" : "INACTIVE"}</span>
        <span class="badge badge-neutral" style="margin-left:4px">$${teacher.salary?.toLocaleString()}/mo</span>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat"><div class="sv">${tClasses.length}</div><div class="sl">Classes</div></div>
      <div class="stat"><div class="sv">${tHalaqas.length}</div><div class="sl">Halaqas</div></div>
      <div class="stat"><div class="sv" style="color:${attRate >= 80 ? "#166534" : attRate >= 60 ? "#854d0e" : "#991b1b"}">${attRate}%</div><div class="sl">Attendance</div></div>
      <div class="stat"><div class="sv">${students.length}</div><div class="sl">Students</div></div>
    </div>
    <div class="grid">
      <div class="info-box"><h3>Personal Info</h3>
        <div class="row"><span class="lbl">Teacher ID</span><span class="val">#${teacher.id}</span></div>
        <div class="row"><span class="lbl">Email</span><span class="val">${u.email || "—"}</span></div>
        <div class="row"><span class="lbl">Phone</span><span class="val">${u.phone || "—"}</span></div>
        <div class="row"><span class="lbl">Base Salary</span><span class="val">$${teacher.salary?.toLocaleString()}/mo</span></div>
      </div>
      <div class="info-box"><h3>Financial Summary</h3>
        <div class="row"><span class="lbl">Total Billed</span><span class="val">$${totalBilled.toLocaleString()}</span></div>
        <div class="row"><span class="lbl">Total Paid</span><span class="val" style="color:#166534">$${totalPaid.toLocaleString()}</span></div>
        <div class="row"><span class="lbl">Outstanding</span><span class="val" style="color:${totalBilled - totalPaid > 0 ? "#991b1b" : "#166534"}">$${(totalBilled - totalPaid).toLocaleString()}</span></div>
        <div class="row"><span class="lbl">Salary Records</span><span class="val">${salaries.length}</span></div>
      </div>
    </div>
    ${
      tClasses.length > 0
        ? `
    <div class="sec">Assigned Classes</div>
    <table><thead><tr><th>Class</th><th>Students</th><th>Halaqas</th></tr></thead><tbody>
      ${tClasses.map((c) => `<tr><td>${c.name}</td><td>${c._count?.students ?? 0}</td><td>${c._count?.halaqas ?? 0}</td></tr>`).join("")}
    </tbody></table>`
        : ""
    }
    ${
      salaries.length > 0
        ? `
    <div class="sec">Salary History</div>
    <table><thead><tr><th>Month</th><th>Total</th><th>Paid</th><th>Remaining</th><th>Status</th></tr></thead><tbody>
      ${salaries
        .map((s) => {
          const rem = (s.totalSalary || 0) - (s.paidAmount || 0);
          return `<tr><td>${new Date(s.month).toLocaleString("en", { month: "long", year: "numeric" })}</td><td>$${s.totalSalary?.toLocaleString()}</td><td style="color:#166534">$${s.paidAmount?.toLocaleString()}</td><td style="color:${rem > 0 ? "#991b1b" : "#166534"}">$${rem.toLocaleString()}</td><td><span class="badge ${s.status === "PAID" ? "badge-success" : s.status === "PARTIAL" ? "badge-warning" : "badge-danger"}">${s.status}</span></td></tr>`;
        })
        .join("")}
    </tbody></table>`
        : ""
    }
    ${
      tAtt.length > 0
        ? `
    <div class="sec">Attendance Summary</div>
    <table><thead><tr><th>Date</th><th>Status</th></tr></thead><tbody>
      ${tAtt
        .slice(0, 20)
        .map(
          (a) =>
            `<tr><td>${new Date(a.date).toLocaleDateString()}</td><td><span class="badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}">${a.status}</span></td></tr>`,
        )
        .join("")}
    </tbody></table>`
        : ""
    }
    <div class="footer"><span>Markiz Islamic School — Confidential</span><span>Printed: ${new Date().toLocaleString()}</span></div>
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
          height: "60vh",
        }}
      >
        <span className="spinner" />
      </div>
    );
  if (!teacher)
    return (
      <div className="page-wrapper">
        <div className="empty-state">
          <div className="empty-state-icon">✦</div>
          <div className="empty-state-text">Teacher not found</div>
          <button
            className="btn btn-secondary"
            style={{ marginTop: "1rem" }}
            onClick={() => navigate("/teachers")}
          >
            ← Back
          </button>
        </div>
      </div>
    );

  const u = teacher.user || {};
  const presentDays = tAtt.filter((a) => a.status === "PRESENT").length;
  const attRate = tAtt.length
    ? Math.round((presentDays / tAtt.length) * 100)
    : 0;
  const attColor =
    attRate >= 80
      ? "var(--teal)"
      : attRate >= 60
        ? "#f59e0b"
        : "var(--crimson)";
  const totalBilled = salaries.reduce((s, x) => s + (x.totalSalary || 0), 0);
  const totalPaid = salaries.reduce((s, x) => s + (x.paidAmount || 0), 0);

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "classes", label: `Classes (${tClasses.length})` },
    { key: "halaqas", label: `Halaqas (${tHalaqas.length})` },
    { key: "students", label: `Students (${students.length})` },
    { key: "schedule", label: "Schedule" },
    { key: "salary", label: `Salary (${salaries.length})` },
    { key: "attendance", label: "Attendance" },
  ];

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      {/* Top bar */}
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
            onClick={() => navigate("/teachers")}
            style={{ padding: "0.4rem 0.85rem" }}
          >
            ← Back
          </button>
          <div>
            <h1 className="page-title" style={{ marginBottom: "0.1rem" }}>
              {u.fullName || "Teacher"}
            </h1>
            <div
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                fontFamily: "'Cinzel',serif",
              }}
            >
              Teacher #{teacher.id}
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
              setForm({ salary: teacher.salary || "" });
              setModal("edit");
            }}
          >
            Edit Salary
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setForm({
                date: new Date().toISOString().slice(0, 7),
                totalSalary: String(teacher.salary || ""),
                paidAmount: "0",
              });
              setModal("salary");
            }}
          >
            + Salary
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setForm({
                date: new Date().toISOString().slice(0, 10),
                status: "PRESENT",
              });
              setModal("attendance");
            }}
          >
            Mark Attendance
          </button>
          <button
            className={`btn ${u.isActive !== false ? "btn-danger" : "btn-secondary"}`}
            onClick={handleToggle}
          >
            {u.isActive !== false ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>

      {/* Profile hero card */}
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
              background: "rgba(45,212,196,0.12)",
              border: "2px solid var(--teal-dim)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Cinzel',serif",
              fontSize: "1.8rem",
              color: "var(--teal)",
              flexShrink: 0,
            }}
          >
            {(u.fullName || "?")[0]}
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
                {u.fullName}
              </span>
              <span
                className={`badge ${u.isActive !== false ? "badge-success" : "badge-danger"}`}
              >
                {u.isActive !== false ? "Active" : "Inactive"}
              </span>
              <span
                style={{
                  fontFamily: "'Cinzel',serif",
                  fontSize: "0.78rem",
                  color: "var(--gold)",
                  background: "rgba(200,169,110,0.1)",
                  padding: "0.2rem 0.6rem",
                  borderRadius: "2px",
                  border: "1px solid var(--gold-dim)",
                }}
              >
                ${teacher.salary?.toLocaleString()}/mo
              </span>
            </div>
            <div
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.88rem",
                marginBottom: "0.5rem",
              }}
            >
              {u.email} {u.phone ? `• ${u.phone}` : ""}
            </div>
          </div>
          {/* Quick stats */}
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {[
              { l: "Classes", v: tClasses.length, col: "var(--gold)" },
              { l: "Halaqas", v: tHalaqas.length, col: "var(--teal)" },
              { l: "Students", v: students.length, col: "#a78bfa" },
              { l: "Attendance", v: `${attRate}%`, col: attColor },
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

      {/* Salary overview bar */}
      {salaries.length > 0 && (
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.75rem",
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
              Salary Progress (All Time)
            </span>
            <span
              style={{
                fontFamily: "'Cinzel',serif",
                fontSize: "0.82rem",
                color: "var(--gold)",
              }}
            >
              ${totalPaid.toLocaleString()} / ${totalBilled.toLocaleString()}
            </span>
          </div>
          <div
            style={{
              height: 6,
              background: "var(--bg-surface)",
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: totalBilled
                  ? `${Math.min(100, (totalPaid / totalBilled) * 100)}%`
                  : "0%",
                background: "var(--teal)",
                borderRadius: 3,
                transition: "width 0.4s",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              gap: "1.5rem",
              marginTop: "0.5rem",
              fontSize: "0.82rem",
            }}
          >
            <span style={{ color: "var(--teal)" }}>
              Paid: ${totalPaid.toLocaleString()}
            </span>
            <span style={{ color: "var(--crimson)" }}>
              Outstanding: ${(totalBilled - totalPaid).toLocaleString()}
            </span>
          </div>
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
            className={`tab ${activeTab === t.key ? "active" : ""}`}
            onClick={() => setActiveTab(t.key)}
            style={{ flexShrink: 0 }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">Personal Information</div>
            {[
              ["Teacher ID", `#${teacher.id}`],
              ["Email", u.email],
              ["Phone", u.phone],
              ["Base Salary", `$${teacher.salary?.toLocaleString()}/mo`],
              ["Status", u.isActive !== false ? "Active" : "Inactive"],
            ].map(([l, v]) => (
              <div
                key={l}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0.5rem 0",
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
                  {l}
                </span>
                <span
                  style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}
                >
                  {v || "—"}
                </span>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-header">Attendance Overview</div>
            <div style={{ textAlign: "center", marginBottom: "1rem" }}>
              <div
                style={{
                  fontFamily: "'Cinzel',serif",
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  color: attColor,
                }}
              >
                {attRate}%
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
                marginBottom: "0.75rem",
                overflow: "hidden",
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
                fontSize: "0.85rem",
              }}
            >
              <span className="badge badge-success">
                Present: {presentDays}
              </span>
              <span className="badge badge-danger">
                Absent: {tAtt.length - presentDays}
              </span>
              <span className="badge badge-neutral">Total: {tAtt.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Classes */}
      {activeTab === "classes" && (
        <div className="grid-3">
          {tClasses.length === 0 ? (
            <div style={{ gridColumn: "1/-1" }}>
              <div className="empty-state">
                <div className="empty-state-icon">▦</div>
                <div className="empty-state-text">No classes assigned</div>
              </div>
            </div>
          ) : (
            tClasses.map((c) => (
              <div key={c.id} className="card">
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1rem",
                    color: "var(--gold)",
                    marginBottom: "0.5rem",
                  }}
                >
                  {c.name}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Students: {c._count?.students ?? 0}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Halaqas: {c._count?.halaqas ?? 0}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Halaqas */}
      {activeTab === "halaqas" && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Halaqa</th>
                  <th>Class</th>
                  <th>Leader</th>
                  <th>Students</th>
                </tr>
              </thead>
              <tbody>
                {tHalaqas.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="empty-state">
                        <div className="empty-state-text">
                          No halaqas assigned
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  tHalaqas.map((h, i) => (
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
                        {h.class?.name || "—"}
                      </td>
                      <td>
                        {h.leader?.user?.fullName ? (
                          <span className="badge badge-success">
                            {h.leader.user.fullName}
                          </span>
                        ) : (
                          <span className="badge badge-neutral">None</span>
                        )}
                      </td>
                      <td>{h._count?.students ?? 0}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Students */}
      {activeTab === "students" && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Halaqa</th>
                  <th>Gender</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-state-text">No students</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((s, i) => (
                    <tr key={s.id}>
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
                            {(s.user?.fullName || "?")[0]}
                          </div>
                          <span>{s.user?.fullName || "—"}</span>
                        </div>
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>
                        {s.class?.name || "—"}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>
                        {s.halaqa?.name || "—"}
                      </td>
                      <td>
                        <span
                          className={`badge ${s.gender === "MALE" ? "badge-neutral" : "badge-warning"}`}
                        >
                          {s.gender}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${s.active ? "badge-success" : "badge-danger"}`}
                        >
                          {s.active ? "Active" : "Inactive"}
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

      {/* Schedule */}
      {activeTab === "schedule" && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Start</th>
                  <th>End</th>
                </tr>
              </thead>
              <tbody>
                {schedule.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="empty-state">
                        <div className="empty-state-text">No schedule</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  schedule.map((s, i) => (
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
                      <td
                        style={{
                          color: "var(--teal)",
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.82rem",
                        }}
                      >
                        {s.startTime
                          ? new Date(s.startTime).toLocaleString()
                          : ""}
                      </td>
                      <td
                        style={{
                          color: "var(--text-muted)",
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.82rem",
                        }}
                      >
                        {s.endTime ? new Date(s.endTime).toLocaleString() : ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Salary */}
      {activeTab === "salary" && (
        <div>
          <div className="grid-3" style={{ marginBottom: "1.25rem" }}>
            <div className="stat-card">
              <div className="stat-value" style={{ color: "var(--gold)" }}>
                ${totalBilled.toLocaleString()}
              </div>
              <div className="stat-label">Total Billed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: "var(--teal)" }}>
                ${totalPaid.toLocaleString()}
              </div>
              <div className="stat-label">Total Paid</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: "var(--crimson)" }}>
                ${(totalBilled - totalPaid).toLocaleString()}
              </div>
              <div className="stat-label">Outstanding</div>
            </div>
          </div>
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Month</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Remaining</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty-state">
                          <div className="empty-state-text">
                            No salary records yet
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    salaries.map((s, i) => {
                      const rem = (s.totalSalary || 0) - (s.paidAmount || 0);
                      const pct = s.totalSalary
                        ? Math.min(100, (s.paidAmount / s.totalSalary) * 100)
                        : 0;
                      return (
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
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.82rem",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {new Date(s.month).toLocaleString("en", {
                              month: "long",
                              year: "numeric",
                            })}
                          </td>
                          <td
                            style={{
                              fontFamily: "'Cinzel',serif",
                              color: "var(--text-primary)",
                            }}
                          >
                            ${s.totalSalary?.toLocaleString()}
                          </td>
                          <td
                            style={{
                              fontFamily: "'Cinzel',serif",
                              color: "var(--teal)",
                            }}
                          >
                            ${s.paidAmount?.toLocaleString()}
                          </td>
                          <td
                            style={{
                              color: rem > 0 ? "var(--crimson)" : "var(--teal)",
                              fontFamily: "'Cinzel',serif",
                            }}
                          >
                            ${rem.toLocaleString()}
                          </td>
                          <td>
                            <div>
                              <span className={`badge ${SAL_COL[s.status]}`}>
                                {s.status}
                              </span>
                              <div
                                style={{
                                  height: 3,
                                  background: "var(--bg-surface)",
                                  borderRadius: 2,
                                  marginTop: "0.25rem",
                                  width: 60,
                                }}
                              >
                                <div
                                  style={{
                                    height: "100%",
                                    width: `${pct}%`,
                                    background: SAL_BAR[s.status],
                                    borderRadius: 2,
                                  }}
                                />
                              </div>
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
      )}

      {/* Attendance */}
      {activeTab === "attendance" && (
        <div>
          {tAtt.length > 0 && (
            <div className="card" style={{ marginBottom: "1.25rem" }}>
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
                    fontSize: "0.7rem",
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
                    color: attColor,
                    fontWeight: 700,
                  }}
                >
                  {attRate}%
                </span>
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
              {/* Calendar dots */}
              <div
                style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}
              >
                {tAtt.map((a) => (
                  <div
                    key={a.id}
                    title={`${new Date(a.date).toLocaleDateString()} — ${a.status}`}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "var(--radius)",
                      fontSize: "0.68rem",
                      fontFamily: "'Cinzel',serif",
                      background:
                        a.status === "PRESENT"
                          ? "rgba(45,212,196,0.15)"
                          : "rgba(200,75,75,0.15)",
                      border: `1px solid ${a.status === "PRESENT" ? "var(--teal-dim)" : "rgba(200,75,75,0.4)"}`,
                      color:
                        a.status === "PRESENT"
                          ? "var(--teal)"
                          : "var(--crimson)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {new Date(a.date).getDate()}
                  </div>
                ))}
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
                  {tAtt.length === 0 ? (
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
                    tAtt.map((a) => (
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

      {/* Modals */}
      {modal === "edit" && (
        <Modal
          title="Update Salary"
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
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "0.85rem",
              marginBottom: "1rem",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}
            >
              Current Salary
            </span>
            <span
              style={{
                color: "var(--gold)",
                fontFamily: "'Cinzel',serif",
                fontWeight: 700,
              }}
            >
              ${teacher.salary?.toLocaleString()}/mo
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">New Monthly Salary ($)</label>
            <input
              className="form-input"
              type="number"
              min="100"
              value={form.salary || ""}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
          </div>
        </Modal>
      )}

      {modal === "salary" && (
        <Modal
          title="Add Salary Record"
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
                onClick={handleCreateSalary}
                disabled={saving}
              >
                {saving ? "Processing..." : "Record Payment"}
              </button>
            </>
          }
        >
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Month</label>
              <input
                className="form-input"
                type="month"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Salary ($)</label>
              <input
                className="form-input"
                type="number"
                value={form.totalSalary || ""}
                onChange={(e) =>
                  setForm({ ...form, totalSalary: e.target.value })
                }
              />
            </div>
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
              <label className="form-label">Amount Paying Now ($)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.paidAmount || ""}
                onChange={(e) =>
                  setForm({ ...form, paidAmount: e.target.value })
                }
                placeholder="0"
              />
            </div>
          </div>
        </Modal>
      )}

      {modal === "attendance" && (
        <Modal
          title="Mark Attendance"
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
                onClick={handleMarkAttendance}
                disabled={saving}
              >
                {saving ? "Saving..." : "Mark"}
              </button>
            </>
          }
        >
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status || "PRESENT"}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
