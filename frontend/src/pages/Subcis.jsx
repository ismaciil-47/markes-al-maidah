import { useState, useEffect } from "react";
import {
  getAllSubcisPending,
  getAllSubcisCompleted,
  createSubcis,
  updateSubcis,
  deleteSubcis,
  getAllHalaqas,
  getAllStudents,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const JUZ = Array.from({ length: 30 }, (_, i) => `Juz ${i + 1}`);
const LEVELS = ["GOOD", "AVERAGE", "BAD"];
const STATUSES = ["PENDING", "COMPLETED", "REVIEWED"];
const LEVEL_COLOR = {
  GOOD: "badge-success",
  AVERAGE: "badge-warning",
  BAD: "badge-danger",
};
const STATUS_COLOR = {
  PENDING: "badge-warning",
  COMPLETED: "badge-success",
  REVIEWED: "badge-neutral",
};

export default function Subcis() {
  const [tab, setTab] = useState("pending");
  const [pending, setPending] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [halaqas, setHalaqas] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [halaqaFilter, setHalaqaFilter] = useState("");
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    studentIds: "",
    halaqaId: "",
    juz: "Juz 1",
  });
  const [updateForm, setUpdateForm] = useState({
    juz: "",
    level: "",
    status: "",
    halaqaId: "",
  });
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [p, c, h, s] = await Promise.allSettled([
        getAllSubcisPending(),
        getAllSubcisCompleted(),
        getAllHalaqas(),
        getAllStudents(),
      ]);
      // subcis pending/completed: { data:[...], pagination:{} } → shorRes wraps in data
      setPending(parseList(p.value));
      setCompleted(parseList(c.value));
      setHalaqas(parseList(h.value));
      setStudents(parseList(s.value));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const list = (tab === "pending" ? pending : completed).filter((s) => {
    const name = s.student?.user?.fullName || "";
    return (
      name.toLowerCase().includes(search.toLowerCase()) &&
      (halaqaFilter ? String(s.halaqaId) === halaqaFilter : true)
    );
  });

  const handleCreate = async () => {
    if (!form.halaqaId) return addToast("Select a halaqa", "error");
    const ids = form.studentIds
      .split(",")
      .map((x) => parseInt(x.trim()))
      .filter((n) => !isNaN(n));
    if (!ids.length) return addToast("Enter at least one student ID", "error");
    setSaving(true);
    try {
      await createSubcis({
        studentId: ids,
        halaqaId: parseInt(form.halaqaId),
        juz: form.juz,
      });
      addToast("Session created");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const openUpdate = (s) => {
    setSelected(s);
    setUpdateForm({
      juz: s.juz,
      level: s.level || "",
      status: s.status,
      halaqaId: String(s.halaqaId),
    });
    setModal("update");
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await updateSubcis(selected.id, {
        studentId: selected.studentId,
        juz: updateForm.juz || undefined,
        level: updateForm.level || undefined,
        status: updateForm.status || undefined,
        halaqaId: updateForm.halaqaId
          ? parseInt(updateForm.halaqaId)
          : undefined,
      });
      addToast("Session updated");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this session?")) return;
    try {
      await deleteSubcis(id);
      addToast("Deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const goodCount = [...pending, ...completed].filter(
    (s) => s.level === "GOOD",
  ).length;
  const avgCount = [...pending, ...completed].filter(
    (s) => s.level === "AVERAGE",
  ).length;
  const badCount = [...pending, ...completed].filter(
    (s) => s.level === "BAD",
  ).length;
  const total = pending.length + completed.length;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Subcis Sessions</h1>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div className="search-bar">
            <span className="search-icon">⊕</span>
            <input
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: "auto", minWidth: 150 }}
            value={halaqaFilter}
            onChange={(e) => setHalaqaFilter(e.target.value)}
          >
            <option value="">All Halaqas</option>
            {halaqas.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm({ studentIds: "", halaqaId: "", juz: "Juz 1" });
              setModal("create");
            }}
          >
            + New Session
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        {[
          { label: "Total", value: total, color: "var(--gold)" },
          { label: "Good", value: goodCount, color: "var(--teal)" },
          { label: "Average", value: avgCount, color: "#f59e0b" },
          { label: "Needs Work", value: badCount, color: "var(--crimson)" },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-value" style={{ color, fontSize: "1.8rem" }}>
              {value}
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

      {/* Distribution bar */}
      {total > 0 && (
        <div
          className="card"
          style={{ marginBottom: "1.5rem", padding: "1rem 1.5rem" }}
        >
          <div
            style={{
              fontFamily: "'Cinzel',serif",
              fontSize: "0.68rem",
              color: "var(--text-muted)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginBottom: "0.6rem",
            }}
          >
            Level Distribution
          </div>
          <div
            style={{
              display: "flex",
              height: 8,
              borderRadius: 4,
              overflow: "hidden",
              gap: 2,
            }}
          >
            {[
              { c: goodCount, bg: "var(--teal)" },
              { c: avgCount, bg: "#f59e0b" },
              { c: badCount, bg: "var(--crimson)" },
            ].map(({ c, bg }, i) =>
              c > 0 ? (
                <div
                  key={i}
                  style={{ flex: c, background: bg, transition: "flex 0.4s" }}
                />
              ) : null,
            )}
          </div>
          <div
            style={{
              display: "flex",
              gap: "1.5rem",
              marginTop: "0.4rem",
              fontSize: "0.78rem",
            }}
          >
            {[
              { l: "Good", c: goodCount, col: "var(--teal)" },
              { l: "Avg", c: avgCount, col: "#f59e0b" },
              { l: "Bad", c: badCount, col: "var(--crimson)" },
            ].map(({ l, c, col }) => (
              <span key={l} style={{ color: col }}>
                {l}: <b>{c}</b>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${tab === "pending" ? "active" : ""}`}
          onClick={() => setTab("pending")}
        >
          Pending ({pending.length})
        </button>
        <button
          className={`tab ${tab === "completed" ? "active" : ""}`}
          onClick={() => setTab("completed")}
        >
          Completed ({completed.length})
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Halaqa</th>
                <th>Teacher</th>
                <th>Juz</th>
                <th>Level</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={9}>
                    <span className="spinner" />
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">☽</div>
                      <div className="empty-state-text">No {tab} sessions</div>
                    </div>
                  </td>
                </tr>
              ) : (
                list.map((s, i) => (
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
                          {(s.student?.user?.fullName || "?")[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {s.student?.user?.fullName ||
                              `Student #${s.studentId}`}
                          </div>
                          <div
                            style={{
                              fontSize: "0.7rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            ID #{s.studentId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "var(--gold)", fontSize: "0.85rem" }}>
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
                      <span
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.75rem",
                          background: "var(--bg-surface)",
                          border: "1px solid var(--border)",
                          borderRadius: 2,
                          padding: "0.15rem 0.5rem",
                        }}
                      >
                        {s.juz}
                      </span>
                    </td>
                    <td>
                      {s.level ? (
                        <span className={`badge ${LEVEL_COLOR[s.level]}`}>
                          {s.level}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_COLOR[s.status]}`}>
                        {s.status}
                      </span>
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {s.date ? new Date(s.date).toLocaleDateString() : "—"}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openUpdate(s)}
                        >
                          Update
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(s.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "create" && (
        <Modal
          title="New Subcis Session"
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
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Creating..." : "Create Session"}
              </button>
            </>
          }
        >
          <div
            style={{
              background: "rgba(200,169,110,0.05)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "0.75rem 1rem",
              marginBottom: "1.25rem",
              fontSize: "0.84rem",
              color: "var(--text-secondary)",
            }}
          >
            💡 Enter multiple student IDs separated by commas for batch entry.
          </div>
          <div className="form-group">
            <label className="form-label">Student ID(s)</label>
            <input
              className="form-input"
              value={form.studentIds}
              onChange={(e) => setForm({ ...form, studentIds: e.target.value })}
              placeholder="1, 2, 3 (comma-separated)"
            />
            {students.length > 0 && (
              <div
                style={{
                  marginTop: "0.35rem",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                }}
              >
                Recent:{" "}
                {students
                  .slice(0, 3)
                  .map((s) => `${s.user?.fullName}(${s.id})`)
                  .join(", ")}
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Halaqa</label>
            <select
              className="form-select"
              value={form.halaqaId}
              onChange={(e) => setForm({ ...form, halaqaId: e.target.value })}
            >
              <option value="">— Select Halaqa —</option>
              {halaqas.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Juz</label>
            <select
              className="form-select"
              value={form.juz}
              onChange={(e) => setForm({ ...form, juz: e.target.value })}
            >
              {JUZ.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}

      {modal === "update" && selected && (
        <Modal
          title="Update Session"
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
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1rem",
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              marginBottom: "1.25rem",
            }}
          >
            <div className="avatar">
              {(selected.student?.user?.fullName || "?")[0]}
            </div>
            <div>
              <div style={{ fontWeight: 500 }}>
                {selected.student?.user?.fullName}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {selected.halaqa?.name} · {selected.juz}
              </div>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Juz</label>
              <select
                className="form-select"
                value={updateForm.juz}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, juz: e.target.value })
                }
              >
                {JUZ.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select
                className="form-select"
                value={updateForm.level}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, level: e.target.value })
                }
              >
                <option value="">— No Level —</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={updateForm.status}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, status: e.target.value })
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Change Halaqa</label>
              <select
                className="form-select"
                value={updateForm.halaqaId}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, halaqaId: e.target.value })
                }
              >
                <option value="">— Keep current —</option>
                {halaqas.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
