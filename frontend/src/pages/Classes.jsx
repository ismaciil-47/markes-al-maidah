import { useState, useEffect } from "react";
import {
  getAllClasses,
  createClass,
  updateClass,
  deleteClass,
  getAllTeachers,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", teacherId: "" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const [cls, tch] = await Promise.all([getAllClasses(), getAllTeachers()]);
      setClasses(parseList(cls));
      setTeachers(parseList(tch));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.teacherId)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createClass({
        name: form.name,
        teacherId: parseInt(form.teacherId),
      });
      addToast("Class created");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleUpdate = async () => {
    if (!form.name) return addToast("Name required", "error");
    setSaving(true);
    try {
      await updateClass(selected.id, { name: form.name });
      addToast("Class updated");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Delete this class?", {
      title: "Delete Class",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await deleteClass(id);
      addToast("Class deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const openEdit = (c) => {
    setSelected(c);
    setForm({ name: c.name, teacherId: String(c.teacherId || "") });
    setModal("edit");
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Classes</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({ name: "", teacherId: "" });
            setModal("create");
          }}
        >
          + Add Class
        </button>
      </div>

      <div className="grid-3">
        {loading ? (
          <div
            style={{ gridColumn: "1/-1", textAlign: "center", padding: "3rem" }}
          >
            <span className="spinner" />
          </div>
        ) : classes.length === 0 ? (
          <div style={{ gridColumn: "1/-1" }}>
            <div className="empty-state">
              <div className="empty-state-icon">▦</div>
              <div className="empty-state-text">No classes found</div>
            </div>
          </div>
        ) : (
          classes.map((c) => (
            <div key={c.id} className="card">
              <div
                style={{
                  fontFamily: "'Poppins',sans-serif",
                  fontSize: "1.05rem",
                  color: "var(--gold)",
                  marginBottom: "0.5rem",
                }}
              >
                {c.name}
              </div>
              <div
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.88rem",
                  marginBottom: "0.25rem",
                }}
              >
                Teacher: {c.teacher?.user?.fullName || "—"}
              </div>
              <div
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.82rem",
                  marginBottom: "0.75rem",
                }}
              >
                Students: {c._count?.students || 0} · Halaqas:{" "}
                {c._count?.halaqas || 0}
              </div>
              <div className="action-group">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEdit(c)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal
          title={modal === "create" ? "Create Class" : "Edit Class"}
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
                onClick={modal === "create" ? handleCreate : handleUpdate}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : modal === "create"
                    ? "Create"
                    : "Update"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Class Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Grade 1A"
            />
          </div>
          {modal === "create" && (
            <div className="form-group">
              <label className="form-label">Assign Teacher</label>
              <select
                className="form-select"
                value={form.teacherId}
                onChange={(e) =>
                  setForm({ ...form, teacherId: e.target.value })
                }
              >
                <option value="">— Select Teacher —</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.user?.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
