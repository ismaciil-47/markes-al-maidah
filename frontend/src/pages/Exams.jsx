import { useState, useEffect } from "react";
import {
  getAllExams,
  createExam,
  deleteExam,
  getAllClasses,
  getExamResults,
  createResult,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [resultsModal, setResultsModal] = useState(false);
  const [examResults, setExamResults] = useState([]);
  const [form, setForm] = useState({ name: "", classId: "", date: "" });
  const [resultForm, setResultForm] = useState({ studentId: "", marks: "" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);

    try {
      const [e, c] = await Promise.all([getAllExams(), getAllClasses()]);

      setExams(e?.data?.data || e?.data || []);

      // FIX
      setClasses(c?.data?.data || c?.data?.classes || c?.data || []);
    } catch (err) {
      addToast(err.message, "error");
    }

    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.classId || !form.date)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createExam({
        name: form.name,
        classId: parseInt(form.classId),
        date: new Date(form.date).toISOString(),
      });
      addToast("Exam created");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this exam?")) return;
    try {
      await deleteExam(id);
      addToast("Exam deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const openResults = async (exam) => {
    setSelected(exam);
    setResultsModal(true);
    setResultForm({ studentId: "", marks: "" });
    try {
      const res = await getExamResults(exam.id);
      setExamResults(parseList(res));
    } catch (e) {
      setExamResults([]);
    }
  };

  const handleAddResult = async () => {
    if (!resultForm.studentId || !resultForm.marks)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createResult({
        examId: selected.id,
        studentId: parseInt(resultForm.studentId),
        marks: parseInt(resultForm.marks),
      });
      addToast("Result added");
      setResultForm({ studentId: "", marks: "" });
      const res = await getExamResults(selected.id);
      setExamResults(parseList(res));
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Exams</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({ name: "", classId: "", date: "" });
            setModal("create");
          }}
        >
          + Create Exam
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Exam Name</th>
                <th>Class</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={5}>
                    <span className="spinner" />
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◈</div>
                      <div className="empty-state-text">No exams found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                exams.map((e, i) => (
                  <tr key={e.id}>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {i + 1}
                    </td>
                    <td style={{ fontWeight: 500 }}>{e.name}</td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {e.class?.name || `Class #${e.classId}`}
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {e.date ? new Date(e.date).toLocaleDateString() : "—"}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openResults(e)}
                        >
                          Results
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(e.id)}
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
          title="Create Exam"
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
          <div className="form-group">
            <label className="form-label">Exam Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Mid-Term Exam"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Class</label>
            <select
              className="form-select"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">— Select Class —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
        </Modal>
      )}

      {resultsModal && selected && (
        <Modal
          title={`Results — ${selected.name}`}
          onClose={() => setResultsModal(false)}
        >
          <div
            style={{
              padding: "0.85rem",
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              marginBottom: "1.25rem",
            }}
          >
            <div className="card-header" style={{ marginBottom: "0.85rem" }}>
              Add Result
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input
                  className="form-input"
                  type="number"
                  value={resultForm.studentId}
                  onChange={(e) =>
                    setResultForm({ ...resultForm, studentId: e.target.value })
                  }
                  placeholder="e.g. 12"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Marks</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  max="100"
                  value={resultForm.marks}
                  onChange={(e) =>
                    setResultForm({ ...resultForm, marks: e.target.value })
                  }
                  placeholder="0–100"
                />
              </div>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddResult}
              disabled={saving}
            >
              {saving ? "Adding..." : "Add Result"}
            </button>
          </div>

          {examResults.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-text">No results yet</div>
            </div>
          ) : (
            <table style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Marks</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {examResults.map((r) => {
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
                      <td>
                        {r.student?.user?.fullName || `Student #${r.studentId}`}
                      </td>
                      <td
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontWeight: 600,
                          color: gc,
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
                            fontSize: "1rem",
                          }}
                        >
                          {g}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Modal>
      )}
    </div>
  );
}
