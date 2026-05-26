import { useState, useEffect } from "react";
import {
  register,
  getAllUsers,
  updateUserByAdmin,
  changeRole,
  deleteUserByAdmin,
  softDeleteUser,
  getUserRecycleBin,
  restoreUser,
} from "../api";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const ROLES = ["ADMIN", "TEACHER", "STUDENT", "PARENT"];
const ROLE_COLORS = {
  ADMIN: "var(--gold)",
  TEACHER: "var(--teal)",
  STUDENT: "#a78bfa",
  PARENT: "#f97316",
};

const emptyCreate = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  role: "STUDENT",
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [recycled, setRecycled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tab, setTab] = useState("active"); // "active" | "recycle"
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [createForm, setCreateForm] = useState(emptyCreate);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      // getAllUsers returns { message, users:[...], usersCount, activrCount, suspendCount }
      const res = await getAllUsers();
      setUsers(
        Array.isArray(res.users)
          ? res.users
          : (res?.data?.users ?? res?.data ?? []),
      );
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  const loadRecycle = async () => {
    try {
      const res = await getUserRecycleBin();
      setRecycled(Array.isArray(res.data) ? res.data : (res?.users ?? []));
    } catch (e) {
      setRecycled([]);
    }
  };

  useEffect(() => {
    load();
    loadRecycle();
  }, []);

  const filtered = users.filter((u) => {
    const matchName =
      (u.fullName || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    const matchStatus =
      statusFilter === "active"
        ? u.isActive === true
        : statusFilter === "inactive"
          ? u.isActive === false
          : true;
    return matchName && matchRole && matchStatus;
  });

  // CREATE — uses register endpoint: POST /api/users/create
  const handleCreate = async () => {
    if (
      !createForm.fullName ||
      !createForm.email ||
      !createForm.phone ||
      !createForm.password
    ) {
      return addToast("Please fill all required fields", "error");
    }
    if (createForm.password !== createForm.confirm) {
      return addToast("Passwords do not match", "error");
    }
    setSaving(true);
    try {
      await register({
        fullName: createForm.fullName,
        email: createForm.email,
        phone: createForm.phone,
        password: createForm.password,
        confirm: createForm.confirm,
        role: createForm.role,
      });
      addToast(`User created successfully as ${createForm.role}`);
      setModal(null);
      setCreateForm(emptyCreate);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // UPDATE — PATCH /api/users/adminUpdate  body: { id, fullName, phone, role }
  const handleUpdate = async () => {
    if (!form.fullName || !form.phone || !form.role)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await updateUserByAdmin({
        id: selected.id,
        fullName: form.fullName,
        phone: form.phone,
        role: form.role,
      });
      addToast("User updated successfully");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // CHANGE ROLE — PATCH /api/users/changeRole  body: { userId, role }
  const handleChangeRole = async () => {
    setSaving(true);
    try {
      await changeRole({ userId: selected.id, role: form.role });
      addToast("Role updated");
      setModal(null);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // SOFT DELETE — PUT /api/users/deleteTemp/:id
  const handleSoftDelete = async (u) => {
    if (
      !confirm(
        `Soft-delete ${u.fullName}? They can be restored from the recycle bin.`,
      )
    )
      return;
    try {
      await softDeleteUser(u.id);
      addToast("User moved to recycle bin");
      load();
      loadRecycle();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  // HARD DELETE — DELETE /api/users/delete/:id
  const handleHardDelete = async (u) => {
    if (!confirm(`PERMANENTLY delete ${u.fullName}? This cannot be undone!`))
      return;
    try {
      await deleteUserByAdmin(u.id);
      addToast("User permanently deleted");
      load();
      loadRecycle();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  // RESTORE
  const handleRestore = async (u) => {
    try {
      await restoreUser(u.id);
      addToast("User restored successfully");
      load();
      loadRecycle();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const roleCounts = ROLES.reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length;
    return acc;
  }, {});
  const activeCount = users.filter((u) => u.isActive).length;
  const inactiveCount = users.filter((u) => !u.isActive).length;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setCreateForm(emptyCreate);
            setModal("create");
          }}
        >
          + Create User
        </button>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        {ROLES.map((role) => (
          <div
            key={role}
            className="stat-card"
            style={{
              cursor: "pointer",
              outline:
                roleFilter === role ? `1px solid ${ROLE_COLORS[role]}` : "none",
            }}
            onClick={() => setRoleFilter(roleFilter === role ? "" : role)}
          >
            <div
              className="stat-value"
              style={{ color: ROLE_COLORS[role], fontSize: "2rem" }}
            >
              {roleCounts[role] || 0}
            </div>
            <div className="stat-label">{role}S</div>
            <div
              className="separator"
              style={{
                background: `linear-gradient(90deg,${ROLE_COLORS[role]},transparent)`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${tab === "active" ? "active" : ""}`}
          onClick={() => setTab("active")}
        >
          Active Users ({users.length})
        </button>
        <button
          className={`tab ${tab === "recycle" ? "active" : ""}`}
          onClick={() => setTab("recycle")}
        >
          Recycle Bin ({recycled.length})
        </button>
      </div>

      {tab === "active" && (
        <>
          {/* Filters */}
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              marginBottom: "1rem",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div className="search-bar" style={{ maxWidth: 280 }}>
              <span className="search-icon">⊕</span>
              <input
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {/* Role chips */}
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <button
                onClick={() => setRoleFilter("")}
                style={{
                  padding: "0.3rem 0.85rem",
                  borderRadius: 20,
                  border: `1px solid ${!roleFilter ? "var(--gold)" : "var(--border)"}`,
                  background: !roleFilter
                    ? "rgba(200,169,110,0.1)"
                    : "transparent",
                  color: !roleFilter ? "var(--gold)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontSize: "0.75rem",
                  fontFamily: "'Cinzel',serif",
                }}
              >
                All
              </button>
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(roleFilter === r ? "" : r)}
                  style={{
                    padding: "0.3rem 0.85rem",
                    borderRadius: 20,
                    border: `1px solid ${roleFilter === r ? ROLE_COLORS[r] : "var(--border)"}`,
                    background:
                      roleFilter === r ? `${ROLE_COLORS[r]}18` : "transparent",
                    color:
                      roleFilter === r
                        ? ROLE_COLORS[r]
                        : "var(--text-secondary)",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    fontFamily: "'Cinzel',serif",
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
            <select
              className="form-select"
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active ({activeCount})</option>
              <option value="inactive">Inactive ({inactiveCount})</option>
            </select>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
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
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">
                          <div className="empty-state-icon">⊛</div>
                          <div className="empty-state-text">No users found</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((u, i) => (
                      <tr key={u.id}>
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
                                background: `${ROLE_COLORS[u.role]}22`,
                                color: ROLE_COLORS[u.role],
                              }}
                            >
                              {u.image ? (
                                <img
                                  src={`http://localhost:8081/uploads/${u.image}`}
                                  alt=""
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: "50%",
                                  }}
                                />
                              ) : (
                                (u.fullName || "?")[0]
                              )}
                            </div>
                            <div>
                              <div style={{ fontWeight: 500 }}>
                                {u.fullName || "—"}
                              </div>
                              <div
                                style={{
                                  fontSize: "0.72rem",
                                  color: "var(--text-muted)",
                                }}
                              >
                                ID #{u.id}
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
                          {u.email}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {u.phone || "—"}
                        </td>
                        <td>
                          <span
                            style={{
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.68rem",
                              letterSpacing: "0.1em",
                              padding: "0.2rem 0.6rem",
                              borderRadius: 3,
                              border: `1px solid ${ROLE_COLORS[u.role]}60`,
                              color: ROLE_COLORS[u.role],
                              background: `${ROLE_COLORS[u.role]}12`,
                            }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}
                          >
                            {u.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div className="action-group">
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setSelected(u);
                                setForm({
                                  fullName: u.fullName,
                                  phone: u.phone || "",
                                  role: u.role,
                                });
                                setModal("edit");
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setSelected(u);
                                setForm({ role: u.role });
                                setModal("role");
                              }}
                            >
                              Role
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleSoftDelete(u)}
                            >
                              Archive
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleHardDelete(u)}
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
            <div
              style={{
                padding: "0.65rem 1.5rem",
                borderTop: "1px solid var(--border)",
                color: "var(--text-muted)",
                fontSize: "0.78rem",
              }}
            >
              Showing {filtered.length} of {users.length} users
            </div>
          </div>
        </>
      )}

      {/* Recycle Bin */}
      {tab === "recycle" && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recycled.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="empty-state">
                        <div className="empty-state-icon">◉</div>
                        <div className="empty-state-text">
                          Recycle bin is empty
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  recycled.map((u, i) => (
                    <tr key={u.id}>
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
                          <div className="avatar" style={{ opacity: 0.5 }}>
                            {(u.fullName || "?")[0]}
                          </div>
                          <span style={{ color: "var(--text-secondary)" }}>
                            {u.fullName || "—"}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.88rem",
                        }}
                      >
                        {u.email}
                      </td>
                      <td>
                        <span
                          style={{
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.68rem",
                            color: ROLE_COLORS[u.role] || "var(--text-muted)",
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRestore(u)}
                          >
                            Restore
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleHardDelete(u)}
                          >
                            Delete Permanently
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
      )}

      {/* CREATE MODAL */}
      {modal === "create" && (
        <Modal
          title="Create New User"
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
                {saving ? "Creating..." : "Create User"}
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
            💡 Creates a user account. To register a Teacher or Student with a
            school profile, also go to the Teachers or Students page after
            creation.
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">
                Full Name <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <input
                className="form-input"
                value={createForm.fullName}
                onChange={(e) =>
                  setCreateForm({ ...createForm, fullName: e.target.value })
                }
                placeholder="Ahmed Mohamed"
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                Role <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <select
                className="form-select"
                value={createForm.role}
                onChange={(e) =>
                  setCreateForm({ ...createForm, role: e.target.value })
                }
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                Email <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <input
                className="form-input"
                type="email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm({ ...createForm, email: e.target.value })
                }
                placeholder="user@school.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                Phone <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <input
                className="form-input"
                value={createForm.phone}
                onChange={(e) =>
                  setCreateForm({ ...createForm, phone: e.target.value })
                }
                placeholder="+252..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                Password <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <input
                className="form-input"
                type="password"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm({ ...createForm, password: e.target.value })
                }
                placeholder="••••••••"
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                Confirm Password{" "}
                <span style={{ color: "var(--crimson)" }}>*</span>
              </label>
              <input
                className="form-input"
                type="password"
                value={createForm.confirm}
                onChange={(e) =>
                  setCreateForm({ ...createForm, confirm: e.target.value })
                }
                placeholder="••••••••"
              />
            </div>
          </div>
          {createForm.password && createForm.confirm && (
            <div
              style={{
                fontSize: "0.82rem",
                color:
                  createForm.password === createForm.confirm
                    ? "var(--teal)"
                    : "var(--crimson)",
                marginTop: "-0.5rem",
                marginBottom: "0.75rem",
              }}
            >
              {createForm.password === createForm.confirm
                ? "✓ Passwords match"
                : "✗ Passwords do not match"}
            </div>
          )}
        </Modal>
      )}

      {/* EDIT MODAL */}
      {modal === "edit" && (
        <Modal
          title={`Edit User — ${selected?.fullName}`}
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
                {saving ? "Saving..." : "Update User"}
              </button>
            </>
          }
        >
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.fullName || ""}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
              <label className="form-label">Role</label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.6rem",
                  marginTop: "0.25rem",
                }}
              >
                {ROLES.map((role) => (
                  <button
                    key={role}
                    onClick={() => setForm({ ...form, role })}
                    type="button"
                    style={{
                      padding: "0.65rem",
                      border: `1px solid ${form.role === role ? ROLE_COLORS[role] : "var(--border)"}`,
                      borderRadius: "var(--radius)",
                      background:
                        form.role === role
                          ? `${ROLE_COLORS[role]}15`
                          : "var(--bg-surface)",
                      color:
                        form.role === role
                          ? ROLE_COLORS[role]
                          : "var(--text-secondary)",
                      cursor: "pointer",
                      fontFamily: "'Cinzel',serif",
                      fontSize: "0.75rem",
                      letterSpacing: "0.1em",
                      transition: "all 0.15s",
                    }}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* CHANGE ROLE MODAL */}
      {modal === "role" && (
        <Modal
          title={`Change Role — ${selected?.fullName}`}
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
                onClick={handleChangeRole}
                disabled={saving}
              >
                {saving ? "Saving..." : "Change Role"}
              </button>
            </>
          }
        >
          <p
            style={{
              color: "var(--text-secondary)",
              marginBottom: "1rem",
              fontSize: "0.9rem",
            }}
          >
            Current:{" "}
            <span
              style={{
                color: ROLE_COLORS[selected?.role],
                fontFamily: "'Cinzel',serif",
                fontSize: "0.82rem",
                fontWeight: 700,
              }}
            >
              {selected?.role}
            </span>
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.75rem",
            }}
          >
            {ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ role })}
                style={{
                  padding: "0.85rem",
                  border: `1px solid ${form.role === role ? ROLE_COLORS[role] : "var(--border)"}`,
                  borderRadius: "var(--radius)",
                  background:
                    form.role === role
                      ? `${ROLE_COLORS[role]}15`
                      : "var(--bg-surface)",
                  color:
                    form.role === role
                      ? ROLE_COLORS[role]
                      : "var(--text-secondary)",
                  cursor: "pointer",
                  fontFamily: "'Cinzel',serif",
                  fontSize: "0.78rem",
                  letterSpacing: "0.1em",
                  transition: "all 0.15s",
                }}
              >
                {role}
                {form.role === role && (
                  <span style={{ marginLeft: "0.5rem" }}>✓</span>
                )}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
