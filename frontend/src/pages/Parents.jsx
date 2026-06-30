import { useState, useEffect } from "react";
import {
  getAllParents,
  createParent,
  updateParent,
  deleteParent,
  register,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

const empty = { fullName: "", email: "", phone: "", password: "", confirm: "" };

export default function Parents() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState({ fullName: "", phone: "" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllParents();
      // getAllParents: { data: { data:[...], pagination:{} } }
      setParents(parseList(res));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = parents.filter((p) =>
    (p.user?.fullName || "").toLowerCase().includes(search.toLowerCase()),
  );

  // Register PARENT user → createParent { userId }
  const handleCreate = async () => {
    if (!form.fullName || !form.email || !form.phone || !form.password)
      return addToast("Fill all fields", "error");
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
        role: "PARENT",
      });
      const userId = userRes?.data?.id ?? userRes?.user?.id ?? userRes?.id;
      if (!userId) throw new Error("Could not get user ID");
      await createParent({ userId });
      addToast("Parent created");
      setModal(null);
      setForm(empty);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleUpdate = async () => {
    if (!editForm.fullName || !editForm.phone) {
      addToast("Please fill all fields", "error");
      return;
    }

    setSaving(true);
    try {
      // Hubi in selected.id uu jiro
      if (!selected?.id) throw new Error("Parent ID not found");

      await updateParent(selected.id, {
        fullName: editForm.fullName,
        phone: editForm.phone,
      });
      addToast("Parent updated successfully");
      setModal(null);
      load(); // Dib u soo shub xogta
    } catch (e) {
      addToast(e.message || "Failed to update parent", "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Delete this parent?", {
      title: "Delete Parent",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await deleteParent(id);
      addToast("Parent deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Parents</h1>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <div className="search-bar">
            <span className="search-icon">⊕</span>
            <input
              placeholder="Search parents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm(empty);
              setModal("create");
            }}
          >
            + Add Parent
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Parent</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Children</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={6}>
                    <span className="spinner" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◑</div>
                      <div className="empty-state-text">No parents found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((p, i) => (
                  <tr key={p.id}>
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
                            background: "rgba(249,115,22,0.12)",
                            color: "#5a6b7d",
                          }}
                        >
                          {(p.user?.fullName || "?")[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {p.user?.fullName || "—"}
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            ID #{p.id}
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
                      {p.user?.email || "—"}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {p.user?.phone || "—"}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {p.students?.length ?? p._count?.students ?? 0}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelected(p);
                            setEditForm({
                              fullName: p.user?.fullName || "",
                              phone: p.user?.phone || "",
                            });
                            setModal("edit");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(p.id)}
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
          title="Add Parent"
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
                {saving ? "Creating..." : "Create Parent"}
              </button>
            </>
          }
        >
          <div
            style={{
              background: "rgba(14,54,97,0.05)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "0.75rem 1rem",
              marginBottom: "1.25rem",
              fontSize: "0.84rem",
              color: "var(--text-secondary)",
            }}
          >
            💡 Creates a PARENT user account, then registers them as a parent.
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Parent Name"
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
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="parent@email.com"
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
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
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

      {modal === "edit" && selected && (
        <Modal
          title={`Edit Parent — ${selected.user?.fullName}`}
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
    </div>
  );
}
