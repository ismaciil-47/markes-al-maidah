import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  activeTeacher,
  deActiveTeacher,
  register,
} from "../api";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  salary: "",
};

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState({ id: "", salary: "" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllTeachers();
      // Returns { pagination: { data:[...], total, ... } }
      const data =
        res?.pagination?.data ?? res?.data?.data ?? res?.data ?? res ?? [];
      setTeachers(Array.isArray(data) ? data : []);
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = teachers.filter((t) =>
    (t.user?.fullName || "").toLowerCase().includes(search.toLowerCase()),
  );

  // Step 1: register user with TEACHER role → Step 2: createTeacher {userId, salary}
  const handleCreate = async () => {
    if (
      !form.fullName ||
      !form.email ||
      !form.phone ||
      !form.password ||
      !form.salary
    )
      return addToast("Please fill all fields", "error");
    if (form.password !== form.confirm)
      return addToast("Passwords do not match", "error");
    if (parseFloat(form.salary) <= 0)
      return addToast("Salary must be greater than 0", "error");
    setSaving(true);
    try {
      const userRes = await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        confirm: form.confirm,
        role: "TEACHER",
      });
      const userId = userRes?.data?.id ?? userRes?.user?.id ?? userRes?.id;
      if (!userId) throw new Error("Could not get user ID after registration");
      await createTeacher({ userId, salary: parseFloat(form.salary) });
      addToast("Teacher created successfully");
      setModal(null);
      setForm(emptyForm);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // updateTeacher body: { id, salary } — NO :id URL param
  const handleUpdate = async () => {
    if (!editForm.salary || parseFloat(editForm.salary) <= 0)
      return addToast("Enter valid salary", "error");
    setSaving(true);
    try {
      await updateTeacher({
        id: parseInt(editForm.id),
        salary: parseFloat(editForm.salary),
      });
      addToast("Salary updated");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // deleteTeacher body: { id } — NO :id URL param
  const handleDelete = async (t) => {
    if (
      !confirm(
        `Delete teacher ${t.user?.fullName}? This will remove all their data.`,
      )
    )
      return;
    try {
      await deleteTeacher({ id: t.id });
      addToast("Teacher deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleToggle = async (t) => {
    try {
      if (t.user?.isActive !== false) await deActiveTeacher(t.id);
      else await activeTeacher(t.id);
      addToast("Status updated");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const totalPayroll = teachers.reduce((s, t) => s + (t.salary || 0), 0);

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Teachers</h1>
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
              placeholder="Search teachers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm(emptyForm);
              setModal("create");
            }}
          >
            + Add Teacher
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        {[
          { label: "Total", value: teachers.length, color: "var(--gold)" },
          {
            label: "Active",
            value: teachers.filter((t) => t.user?.isActive !== false).length,
            color: "var(--teal)",
          },
          {
            label: "Inactive",
            value: teachers.filter((t) => t.user?.isActive === false).length,
            color: "var(--crimson)",
          },
          {
            label: "Monthly Payroll",
            value: `$${totalPayroll.toLocaleString()}`,
            color: "var(--gold-light)",
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-value" style={{ color, fontSize: "1.5rem" }}>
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
                <th>Teacher</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Classes</th>
                <th>Halaqas</th>
                <th>Salary</th>
                <th>Status</th>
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
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">✦</div>
                      <div className="empty-state-text">No teachers found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((t, i) => (
                  <tr key={t.id}>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.85rem",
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
                            background: "rgba(45,212,196,0.12)",
                            color: "var(--teal)",
                          }}
                        >
                          {t.user?.image ? (
                            <img
                              src={`http://localhost:8081/uploads/${t.user.image}`}
                              alt=""
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "50%",
                              }}
                            />
                          ) : (
                            (t.user?.fullName || "?")[0]
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {t.user?.fullName || "—"}
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            ID #{t.id}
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
                      {t.user?.email || "—"}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {t.user?.phone || "—"}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t._count?.classes ?? 0}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t._count?.halaqas ?? 0}
                    </td>
                    <td
                      style={{
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                        fontWeight: 600,
                      }}
                    >
                      ${t.salary?.toLocaleString() || 0}
                    </td>
                    <td>
                      <span
                        className={`badge ${t.user?.isActive !== false ? "badge-success" : "badge-danger"}`}
                      >
                        {t.user?.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/teachers/${t.id}`)}
                        >
                          View
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelected(t);
                            setEditForm({
                              id: String(t.id),
                              salary: String(t.salary || ""),
                            });
                            setModal("edit");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggle(t)}
                        >
                          {t.user?.isActive !== false
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(t)}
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

      {/* CREATE */}
      {modal === "create" && (
        <Modal
          title="Add New Teacher"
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
                {saving ? "Creating..." : "Create Teacher"}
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
            💡 First creates a TEACHER user account, then registers the teacher
            profile with salary.
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Teacher Name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Salary ($)</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                placeholder="500"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="teacher@school.com"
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
          </div>
        </Modal>
      )}

      {/* EDIT SALARY */}
      {modal === "edit" && selected && (
        <Modal
          title={`Update Salary — ${selected.user?.fullName}`}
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
                {saving ? "Updating..." : "Update Salary"}
              </button>
            </>
          }
        >
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "0.85rem 1rem",
              marginBottom: "1.25rem",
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
                fontFamily: "'Cinzel',serif",
                color: "var(--gold)",
                fontWeight: 700,
              }}
            >
              ${selected.salary?.toLocaleString()}/mo
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">New Monthly Salary ($)</label>
            <input
              className="form-input"
              type="number"
              min="1"
              value={editForm.salary}
              onChange={(e) =>
                setEditForm({ ...editForm, salary: e.target.value })
              }
              placeholder="Enter new salary"
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
