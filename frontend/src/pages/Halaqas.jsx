import { useState, useEffect } from "react";
import {
  getAllHalaqas,
  createHalaqa,
  updateHalaqa,
  deleteHalaqa,
  getAllTeachers,
  getAllClasses,
  setHalaqaLeader,
  removeHalaqaLeader,
} from "../api";

import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

export default function Halaqas() {
  const [halaqas, setHalaqas] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const [form, setForm] = useState({
    name: "",
    teacherId: "",
    classId: "",
  });

  // 👇 NEW: leader modal state
  const [leaderModal, setLeaderModal] = useState(false);
  const [selectedHalaqa, setSelectedHalaqa] = useState(null);
  const [leaderForm, setLeaderForm] = useState({ studentId: "" });

  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const [h, t, c] = await Promise.all([
        getAllHalaqas(),
        getAllTeachers(),
        getAllClasses(),
      ]);

      setHalaqas(parseList(h));
      setTeachers(parseList(t));
      setClasses(parseList(c));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.teacherId || !form.classId)
      return addToast("Fill all fields", "error");

    setSaving(true);
    try {
      await createHalaqa({
        name: form.name,
        teacherId: parseInt(form.teacherId),
        classId: parseInt(form.classId),
      });

      addToast("Halaqa created");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Delete this halaqa?", {
      title: "Delete Halaqa",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      await deleteHalaqa(id);
      addToast("Halaqa deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  // =========================
  // 👇 SET LEADER
  // =========================
  const openLeaderModal = (halaqa) => {
    setSelectedHalaqa(halaqa);
    setLeaderForm({ studentId: "" });
    setLeaderModal(true);
  };

  const handleSetLeader = async () => {
    if (!leaderForm.studentId) return addToast("Select student", "error");

    setSaving(true);
    try {
      await setHalaqaLeader(selectedHalaqa.id, {
        studentId: parseInt(leaderForm.studentId),
      });

      addToast("Leader assigned");
      setLeaderModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // =========================
  // 👇 REMOVE LEADER
  // =========================
  const handleRemoveLeader = async (id) => {
    try {
      await removeHalaqaLeader(id);
      addToast("Leader removed");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">Halaqas</h1>

        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({ name: "", teacherId: "", classId: "" });
            setModal("create");
          }}
        >
          + Create Halaqa
        </button>
      </div>

      {/* TABLE */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Halaqa Name</th>
                <th>Teacher</th>
                <th>Class</th>
                <th>Leader</th>
                <th>Students</th>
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
              ) : halaqas.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◉</div>
                      <div className="empty-state-text">No halaqas found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                halaqas.map((h, i) => (
                  <tr key={h.id}>
                    <td>{i + 1}</td>
                    <td style={{ color: "var(--gold)" }}>{h.name}</td>
                    <td>{h.teacher?.user?.fullName || "—"}</td>
                    <td>{h.class?.name || "—"}</td>
                    <td style={{ color: "var(--teal)" }}>
                      {h.leader?.user?.fullName || "—"}
                    </td>
                    <td>{h._count?.students || 0}</td>

                    <td>
                      <div className="action-group">
                        {/* SET LEADER */}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openLeaderModal(h)}
                        >
                          Set Leader
                        </button>

                        {/* REMOVE LEADER */}
                        {h.leaderId && (
                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() => handleRemoveLeader(h.id)}
                          >
                            Remove
                          </button>
                        )}

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(h.id)}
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

      {/* CREATE MODAL */}
      {modal === "create" && (
        <Modal
          title="Create Halaqa"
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
                {saving ? "Creating..." : "Create"}
              </button>
            </>
          }
        >
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Halaqa name"
          />
          <select
            className="form-select"
            value={form.teacherId}
            onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
          >
            <option value="">Select Teacher</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.user?.fullName}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={form.classId}
            onChange={(e) => setForm({ ...form, classId: e.target.value })}
          >
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Modal>
      )}

      {/* 👇 LEADER MODAL */}
      {leaderModal && selectedHalaqa && (
        <Modal
          title="Assign Leader"
          onClose={() => setLeaderModal(false)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setLeaderModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-primary"
                onClick={handleSetLeader}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label>Select Student</label>

            <select
              className="form-select"
              value={leaderForm.studentId}
              onChange={(e) => setLeaderForm({ studentId: e.target.value })}
            >
              <option value="">-- Select Student --</option>

              {(selectedHalaqa.students || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user?.fullName}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
