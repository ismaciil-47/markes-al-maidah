import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  activeStudent,
  deActiveStudent,
  assignToClass,
  assignToHalaqa,
  getAllClasses,
  getAllHalaqas,
  getAllParents,
  register,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const empty = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  gender: "MALE",
  classId: "",
  halaqaId: "",
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [halaqas, setHalaqas] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: "",
    gender: "MALE",
  });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllStudents();
      setStudents(parseList(res));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    getAllClasses()
      .then((r) => setClasses(parseList(r)))
      .catch(() => {});
    getAllHalaqas()
      .then((r) => setHalaqas(parseList(r)))
      .catch(() => {});
    getAllParents()
      .then((r) => setParents(parseList(r)))
      .catch(() => {});
  }, []);

  const filtered = students.filter((s) => {
    const name = s.user?.fullName || "";
    return (
      name.toLowerCase().includes(search.toLowerCase()) &&
      (genderFilter ? s.gender === genderFilter : true)
    );
  });

  // Step 1: register user as STUDENT → Step 2: createStudent { userId, gender, ... }
  const handleCreate = async () => {
    if (!form.fullName || !form.email || !form.phone || !form.password)
      return addToast("Fill all required fields", "error");
    if (form.password !== form.confirm)
      return addToast("Passwords do not match", "error");
    setSaving(true);
    try {
      const userRes = await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        confirm: form.confirm,
        role: "STUDENT",
      });
      const userId = userRes?.data?.id ?? userRes?.user?.id ?? userRes?.id;
      if (!userId) throw new Error("Could not get user ID after registration");
      await createStudent({
        userId,
        gender: form.gender,
        ...(form.classId && { classId: parseInt(form.classId) }),
        ...(form.halaqaId && { halaqaId: parseInt(form.halaqaId) }),
      });
      addToast("Student created");
      setModal(null);
      setForm(empty);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // updateStudent: PATCH /students/update/:id  body: { fullName?, phone?, gender? }
  const handleUpdate = async () => {
    setSaving(true);
    try {
      await updateStudent(selected.id, {
        fullName: editForm.fullName || undefined,
        phone: editForm.phone || undefined,
        gender: editForm.gender,
      });
      addToast("Student updated");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (s) => {
    if (!confirm(`Delete student ${s.user?.fullName}? This cannot be undone.`))
      return;
    try {
      await deleteStudent(s.id);
      addToast("Student deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  // NOTE: backend activeStudent sets active=false, deActiveStudent sets active=true (reversed naming)
  const handleToggleActive = async (s) => {
    try {
      if (s.active)
        await activeStudent(s.id); // → active=false
      else await deActiveStudent(s.id); // → active=true
      addToast(s.active ? "Deactivated" : "Activated");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleAssignClass = async () => {
    if (!form.classId) return addToast("Select a class", "error");
    setSaving(true);
    try {
      await assignToClass(selected.id, { classId: parseInt(form.classId) });
      addToast("Assigned to class");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleAssignHalaqa = async () => {
    if (!form.halaqaId) return addToast("Select a halaqa", "error");
    setSaving(true);
    try {
      await assignToHalaqa(selected.id, { halaqaId: parseInt(form.halaqaId) });
      addToast("Assigned to halaqa");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const classHalaqas = form.classId
    ? halaqas.filter((h) => h.classId === parseInt(form.classId))
    : halaqas;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Students</h1>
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
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: "auto" }}
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
          >
            <option value="">All Genders</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm(empty);
              setModal("create");
            }}
          >
            + Add Student
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        {[
          { label: "Total", value: students.length, color: "var(--gold)" },
          {
            label: "Active",
            value: students.filter((s) => s.active).length,
            color: "var(--teal)",
          },
          {
            label: "Male",
            value: students.filter((s) => s.gender === "MALE").length,
            color: "#60a5fa",
          },
          {
            label: "Female",
            value: students.filter((s) => s.gender === "FEMALE").length,
            color: "#f472b6",
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-value" style={{ color, fontSize: "1.8rem" }}>
              {value}
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Class</th>
                <th>Halaqa</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={8}>
                    <span className="spinner" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◎</div>
                      <div className="empty-state-text">No students found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((s, i) => (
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
                        <div
                          className="avatar"
                          style={{
                            background:
                              s.gender === "FEMALE"
                                ? "rgba(244,114,182,0.12)"
                                : "rgba(96,165,250,0.12)",
                            color:
                              s.gender === "FEMALE" ? "#f472b6" : "#60a5fa",
                          }}
                        >
                          {(s.user?.fullName || "?")[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {s.user?.fullName || "—"}
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            ID #{s.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td
                      style={{
                        color: "var(--text-secondary)",
                        fontSize: "0.88rem",
                      }}
                    >
                      {s.user?.email || "—"}
                    </td>
                    <td>
                      <span
                        className={`badge ${s.gender === "MALE" ? "badge-neutral" : "badge-warning"}`}
                      >
                        {s.gender}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {s.class?.name || (
                        <span style={{ color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {s.halaqa?.name || (
                        <span style={{ color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${s.active ? "badge-success" : "badge-danger"}`}
                      >
                        {s.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/students/${s.id}`)}
                        >
                          View
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelected(s);
                            setEditForm({
                              fullName: s.user?.fullName || "",
                              phone: s.user?.phone || "",
                              gender: s.gender || "MALE",
                            });
                            setModal("edit");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelected(s);
                            setForm({ ...empty });
                            setModal("assignClass");
                          }}
                        >
                          Class
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelected(s);
                            setForm({ ...empty });
                            setModal("assignHalaqa");
                          }}
                        >
                          Halaqa
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggleActive(s)}
                        >
                          {s.active ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(s)}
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

      {/* Create */}
      {modal === "create" && (
        <Modal
          title="Register New Student"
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
                {saving ? "Creating..." : "Create Student"}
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
            💡 Registers a STUDENT user, then creates the student profile.
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Ahmed Mohamed"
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
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="student@school.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+252..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                className="form-input"
                type="password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Class (optional)</label>
              <select
                className="form-select"
                value={form.classId}
                onChange={(e) =>
                  setForm({ ...form, classId: e.target.value, halaqaId: "" })
                }
              >
                <option value="">— None —</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Halaqa (optional)</label>
              <select
                className="form-select"
                value={form.halaqaId}
                onChange={(e) => setForm({ ...form, halaqaId: e.target.value })}
              >
                <option value="">— None —</option>
                {classHalaqas.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit */}
      {modal === "edit" && selected && (
        <Modal
          title={`Edit — ${selected.user?.fullName}`}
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
                value={editForm.fullName}
                onChange={(e) =>
                  setEditForm({ ...editForm, fullName: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={editForm.gender}
                onChange={(e) =>
                  setEditForm({ ...editForm, gender: e.target.value })
                }
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Assign Class */}
      {modal === "assignClass" && selected && (
        <Modal
          title={`Assign Class — ${selected.user?.fullName}`}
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
                disabled={saving}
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
              {selected.class?.name || "Not assigned"}
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">Select Class</label>
            <select
              className="form-select"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">— Choose Class —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}

      {/* Assign Halaqa */}
      {modal === "assignHalaqa" && selected && (
        <Modal
          title={`Assign Halaqa — ${selected.user?.fullName}`}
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
                disabled={saving}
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
              {selected.halaqa?.name || "Not assigned"}
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">Select Halaqa</label>
            <select
              className="form-select"
              value={form.halaqaId}
              onChange={(e) => setForm({ ...form, halaqaId: e.target.value })}
            >
              <option value="">— Choose Halaqa —</option>
              {halaqas.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.class?.name || "No class"})
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
