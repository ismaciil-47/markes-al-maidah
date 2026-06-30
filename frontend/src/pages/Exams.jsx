import { useState, useEffect } from "react";
import {
  getAllExams,
  createExam,
  deleteExam,
  getAllClasses,
  getExamResults,
  createResult,
  getAllStudents,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [resultsModal, setResultsModal] = useState(false);
  const [examResults, setExamResults] = useState([]);
  const [form, setForm] = useState({ name: "", classId: "", date: "" });
  const [resultForm, setResultForm] = useState({ studentId: "", marks: "" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const [e, c, s] = await Promise.all([
        getAllExams(),
        getAllClasses(),
        getAllStudents(),
      ]);

      setExams(e?.data?.data || e?.data || []);
      setClasses(c?.data?.data || c?.data?.classes || c?.data || []);
      setStudents(parseList(s));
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
    const ok = await confirm("Delete this exam?", {
      title: "Delete Exam",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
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
              {exams.map((e, i) => (
                <tr key={e.id}>
                  <td>{i + 1}</td>
                  <td>{e.name}</td>
                  <td>{e.class?.name || `Class #${e.classId}`}</td>
                  <td>
                    {e.date ? new Date(e.date).toLocaleDateString() : "—"}
                  </td>
                  <td>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
                <label className="form-label">Student</label>
                <select
                  className="form-select"
                  value={resultForm.studentId}
                  onChange={(e) =>
                    setResultForm({ ...resultForm, studentId: e.target.value })
                  }
                >
                  <option value="">— Select Student —</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.user?.fullName || s.fullName || `Student #${s.id}`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Marks</label>
                <input
                  className="form-input"
                  type="number"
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
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Marks</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {examResults.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {r.student?.user?.fullName || `Student #${r.studentId}`}
                    </td>
                    <td>{r.marks}</td>
                    <td>
                      {r.marks >= 90
                        ? "A"
                        : r.marks >= 80
                          ? "B"
                          : r.marks >= 70
                            ? "C"
                            : "F"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {modal === "create" && (
        <Modal title="Create New Exam" onClose={() => setModal(null)}>
          <div className="form-group">
            <label className="form-label">Exam Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Class</label>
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
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" onClick={handleCreate}>
            Create Exam
          </button>
        </Modal>
      )}
    </div>
  );
}
