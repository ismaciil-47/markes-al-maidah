import { useState, useEffect } from "react";
import {
  getAllSchedules,
  createSchedule,
  deleteSchedule,
  getAllClasses,
  getAllTeachers,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

export default function Schedule() {
  const [schedules, setSchedules] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    classId: "",
    teacherId: "",
    subject: "",
    startTime: "",
    endTime: "",
  });
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const [s, c, t] = await Promise.all([
        getAllSchedules(),
        getAllClasses(),
        getAllTeachers(),
      ]);
      // schedules response: { schedules:[...], pagination:{} }
      setSchedules(parseList(s));
      setClasses(parseList(c));
      setTeachers(parseList(t));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (
      !form.classId ||
      !form.teacherId ||
      !form.subject ||
      !form.startTime ||
      !form.endTime
    )
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createSchedule({
        classId: parseInt(form.classId),
        teacherId: parseInt(form.teacherId),
        subject: form.subject,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      });
      addToast("Schedule created");
      setModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Delete this schedule?", {
      title: "Delete Schedule",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await deleteSchedule(id);
      addToast("Deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Schedule</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({
              classId: "",
              teacherId: "",
              subject: "",
              startTime: "",
              endTime: "",
            });
            setModal(true);
          }}
        >
          + Add Schedule
        </button>
      </div>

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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={7}>
                    <span className="spinner" />
                  </td>
                </tr>
              ) : schedules.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">⊡</div>
                      <div className="empty-state-text">No schedules</div>
                    </div>
                  </td>
                </tr>
              ) : (
                schedules.map((s, i) => (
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
                    <td>{s.class?.name || `Class #${s.classId}`}</td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {s.teacher?.user?.fullName || `Teacher #${s.teacherId}`}
                    </td>
                    <td
                      style={{
                        color: "var(--teal)",
                        fontFamily: "'Poppins',sans-serif",
                        fontSize: "0.78rem",
                      }}
                    >
                      {s.startTime
                        ? new Date(s.startTime).toLocaleString()
                        : ""}
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontFamily: "'Poppins',sans-serif",
                        fontSize: "0.78rem",
                      }}
                    >
                      {s.endTime ? new Date(s.endTime).toLocaleString() : ""}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(s.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title="Add Schedule"
          onClose={() => setModal(false)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Creating..." : "Create"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input
              className="form-input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Quran Recitation"
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Class</label>
              <select
                className="form-select"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                <option value="">— Select —</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Teacher</label>
              <select
                className="form-select"
                value={form.teacherId}
                onChange={(e) =>
                  setForm({ ...form, teacherId: e.target.value })
                }
              >
                <option value="">— Select —</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.user?.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                className="form-input"
                type="datetime-local"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Time</label>
              <input
                className="form-input"
                type="datetime-local"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
