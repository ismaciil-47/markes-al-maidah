import { useState, useEffect } from "react";
import {
  getAllPayments,
  createPayment,
  updatePaymentStatus,
  deletePayment,
  getAllParents,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const STATUS_COLORS = {
  PAID: "badge-success",
  PARTIAL: "badge-warning",
  PENDING: "badge-danger",
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);

  const [form, setForm] = useState({
    parentId: "",
    studentId: "",
    totalAmount: "",
  });

  const [saving, setSaving] = useState(false);

  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);

    try {
      const [p, par] = await Promise.all([getAllPayments(), getAllParents()]);

      setPayments(parseList(p));
      setParents(parseList(par));
    } catch (e) {
      addToast(e.message, "error");
    }

    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleParentChange = (parentId) => {
    setForm({
      ...form,
      parentId,
      studentId: "",
    });

    const parent = parents.find((p) => p.id === Number(parentId));

    const parentStudents = parent?.students?.map((sp) => sp.student) || [];

    setStudents(parentStudents);
  };

  const handleCreate = async () => {
    if (!form.parentId || !form.studentId || !form.totalAmount) {
      return addToast("Fill all fields", "error");
    }

    setSaving(true);

    try {
      await createPayment({
        parentId: parseInt(form.parentId),

        totalAmount: parseFloat(form.totalAmount),

        items: [
          {
            studentId: parseInt(form.studentId),

            amount: parseFloat(form.totalAmount),
          },
        ],
      });

      addToast("Payment created");

      setModal(false);

      setForm({
        parentId: "",
        studentId: "",
        totalAmount: "",
      });

      setStudents([]);

      load();
    } catch (e) {
      addToast(e.message, "error");
    }

    setSaving(false);
  };

  const handleStatus = async (id, status) => {
    try {
      await updatePaymentStatus(id, { status });

      addToast("Status updated");

      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this payment?")) return;

    try {
      await deletePayment(id);

      addToast("Deleted");

      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const totalRevenue = payments
    .filter((p) => p.status === "PAID")
    .reduce((a, p) => a + (p.totalAmount || 0), 0);

  const totalPending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((a, p) => a + (p.totalAmount || 0), 0);

  const totalPartial = payments
    .filter((p) => p.status === "PARTIAL")
    .reduce((a, p) => a + (p.totalAmount || 0), 0);

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">Payments</h1>

        <button className="btn btn-primary" onClick={() => setModal(true)}>
          + Record Payment
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--teal)" }}>
            ${totalRevenue.toLocaleString()}
          </div>

          <div className="stat-label">Collected</div>
        </div>

        <div className="stat-card">
          <div className="stat-value" style={{ color: "#f59e0b" }}>
            ${totalPartial.toLocaleString()}
          </div>

          <div className="stat-label">Partial</div>
        </div>

        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--crimson)" }}>
            ${totalPending.toLocaleString()}
          </div>

          <div className="stat-label">Pending</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Parent</th>
                <th>Students</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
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
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◇</div>

                      <div className="empty-state-text">No payments found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((p, i) => (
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
                      {p.parent?.user?.fullName || `Parent #${p.parentId}`}
                    </td>

                    <td>
                      {p.items?.map((item) => (
                        <div key={item.id}>{item.student?.user?.fullName}</div>
                      ))}
                    </td>

                    <td
                      style={{
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                        fontWeight: 600,
                      }}
                    >
                      ${p.totalAmount?.toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          STATUS_COLORS[p.status] || "badge-neutral"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>

                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {p.date ? new Date(p.date).toLocaleDateString() : "—"}
                    </td>

                    <td>
                      <div className="action-group">
                        {p.status !== "PAID" && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleStatus(p.id, "PAID")}
                          >
                            Mark Paid
                          </button>
                        )}

                        {p.status === "PENDING" && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleStatus(p.id, "PARTIAL")}
                          >
                            Partial
                          </button>
                        )}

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

      {modal && (
        <Modal
          title="Record Payment"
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
                {saving ? "Saving..." : "Create"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Parent</label>

            <select
              className="form-select"
              value={form.parentId}
              onChange={(e) => handleParentChange(e.target.value)}
            >
              <option value="">— Select Parent —</option>

              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.user?.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Student</label>

            <select
              className="form-select"
              value={form.studentId}
              onChange={(e) =>
                setForm({
                  ...form,
                  studentId: e.target.value,
                })
              }
            >
              <option value="">— Select Student —</option>

              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user?.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Total Amount ($)</label>

            <input
              className="form-input"
              type="number"
              step="0.01"
              value={form.totalAmount}
              onChange={(e) =>
                setForm({
                  ...form,
                  totalAmount: e.target.value,
                })
              }
              placeholder="0.00"
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
