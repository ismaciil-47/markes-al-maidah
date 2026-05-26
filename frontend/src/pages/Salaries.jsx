import { useState, useEffect } from "react";
import {
  getAllTeachers,
  createSalary,
  updateSalary,
  getTeacherSalaryHistory,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const S_COL = {
  PAID: "badge-success",
  PARTIAL: "badge-warning",
  UNPAID: "badge-danger",
};
const S_BAR = {
  PAID: "var(--teal)",
  PARTIAL: "#f59e0b",
  UNPAID: "var(--crimson)",
};

export default function Salaries() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [createModal, setCreateModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [history, setHistory] = useState([]);
  const [historySummary, setHistorySummary] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [form, setForm] = useState({
    teacherId: "",
    totalSalary: "",
    paidAmount: "0",
    month: "",
  });
  const [updateForm, setUpdateForm] = useState({ paidAmount: "" });
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllTeachers();
      setTeachers(parseList(res));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openHistory = async (teacher) => {
    setSelectedTeacher(teacher);
    setHistoryModal(true);
    setHistoryLoading(true);
    try {
      // Returns { message, data: { data:[...], summary:{ total, totalEarn, totalPaid } } }
      const res = await getTeacherSalaryHistory(teacher.id);
      const payload = res?.data ?? res ?? {};
      setHistory(Array.isArray(payload.data) ? payload.data : parseList(res));
      setHistorySummary(payload.summary ?? null);
    } catch (e) {
      setHistory([]);
      setHistorySummary(null);
    }
    setHistoryLoading(false);
  };

  const openCreate = (teacher) => {
    setSelectedTeacher(teacher);
    const now = new Date();
    setForm({
      teacherId: String(teacher.id),
      totalSalary: String(teacher.salary || ""),
      paidAmount: "0",
      month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    });
    setCreateModal(true);
  };

  const handleCreate = async () => {
    if (!form.month || !form.totalSalary)
      return addToast("Fill all fields", "error");
    if (parseFloat(form.totalSalary) < 100)
      return addToast("Total salary must be at least $100", "error");
    setSaving(true);
    try {
      await createSalary({
        teacherId: parseInt(form.teacherId),
        totalSalary: parseFloat(form.totalSalary),
        paidAmount: parseFloat(form.paidAmount) || 0,
        month: new Date(form.month + "-01").toISOString(),
      });
      addToast("Salary recorded — teacher notified via email & WhatsApp");
      setCreateModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const openUpdate = (salary) => {
    setSelectedSalary(salary);
    setUpdateForm({ paidAmount: "" });
    setUpdateModal(true);
    setHistoryModal(false);
  };

  const handleUpdate = async () => {
    if (!updateForm.paidAmount || parseFloat(updateForm.paidAmount) <= 0)
      return addToast("Enter a valid amount", "error");
    setSaving(true);
    try {
      await updateSalary(selectedSalary.id, {
        paidAmount: parseFloat(updateForm.paidAmount),
      });
      addToast("Payment updated — teacher notified");
      setUpdateModal(false);
      if (selectedTeacher) openHistory(selectedTeacher);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const filtered = teachers.filter((t) =>
    (t.user?.fullName || "").toLowerCase().includes(search.toLowerCase()),
  );
  const totalPayroll = teachers.reduce((s, t) => s + (t.salary || 0), 0);

  const paidAmt = parseFloat(form.paidAmount) || 0;
  const totalAmt = parseFloat(form.totalSalary) || 0;
  const salStatus =
    paidAmt === 0 ? "UNPAID" : paidAmt < totalAmt ? "PARTIAL" : "PAID";

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">Teacher Salaries</h1>
        <div className="search-bar">
          <span className="search-icon">⊕</span>
          <input
            placeholder="Search teachers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Summary */}
      <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--gold)" }}>
            ${totalPayroll.toLocaleString()}
          </div>
          <div className="stat-label">Monthly Payroll</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--teal)" }}>
            {teachers.filter((t) => t.user?.isActive !== false).length}
          </div>
          <div className="stat-label">Active Teachers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--gold-light)" }}>
            $
            {teachers.length
              ? Math.round(totalPayroll / teachers.length).toLocaleString()
              : 0}
          </div>
          <div className="stat-label">Avg Salary</div>
        </div>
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
                <th>Base Salary</th>
                <th>Classes</th>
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
                      <div className="empty-state-icon">✧</div>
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
                            background: "rgba(45,212,196,0.12)",
                            color: "var(--teal)",
                          }}
                        >
                          {(t.user?.fullName || "?")[0]}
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
                        color: "var(--gold)",
                        fontFamily: "'Cinzel',serif",
                        fontWeight: 700,
                      }}
                    >
                      ${t.salary?.toLocaleString() || 0}/mo
                    </td>
                    <td
                      style={{
                        color: "var(--text-secondary)",
                        textAlign: "center",
                      }}
                    >
                      {t._count?.classes || 0}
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
                          className="btn btn-primary btn-sm"
                          onClick={() => openCreate(t)}
                        >
                          Pay Salary
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openHistory(t)}
                        >
                          History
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

      {/* Create Salary Modal */}
      {createModal && selectedTeacher && (
        <Modal
          title={`Pay Salary — ${selectedTeacher.user?.fullName}`}
          onClose={() => setCreateModal(false)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setCreateModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Processing..." : "Record Payment"}
              </button>
            </>
          }
        >
          <div
            style={{
              background: "rgba(200,169,110,0.06)",
              border: "1px solid var(--gold-dim)",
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
              Base Salary
            </span>
            <span
              style={{
                fontFamily: "'Cinzel',serif",
                color: "var(--gold)",
                fontWeight: 700,
              }}
            >
              ${selectedTeacher.salary?.toLocaleString()}/mo
            </span>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Month</label>
              <input
                className="form-input"
                type="month"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Salary ($)</label>
              <input
                className="form-input"
                type="number"
                min="100"
                value={form.totalSalary}
                onChange={(e) =>
                  setForm({ ...form, totalSalary: e.target.value })
                }
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Amount Paying Now ($)</label>
            <input
              className="form-input"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={form.paidAmount}
              onChange={(e) => setForm({ ...form, paidAmount: e.target.value })}
            />
          </div>
          {form.totalSalary && (
            <div
              style={{
                padding: "0.75rem 1rem",
                background: "var(--bg-surface)",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                fontSize: "0.85rem",
              }}
            >
              {salStatus === "PAID" ? (
                <span style={{ color: "var(--teal)" }}>
                  ✓ Full payment — status: PAID
                </span>
              ) : salStatus === "UNPAID" ? (
                <span style={{ color: "var(--crimson)" }}>
                  No payment — status: UNPAID
                </span>
              ) : (
                <span style={{ color: "#f59e0b" }}>
                  Partial — ${(totalAmt - paidAmt).toFixed(2)} remaining —
                  status: PARTIAL
                </span>
              )}
            </div>
          )}
        </Modal>
      )}

      {/* History Modal */}
      {historyModal && selectedTeacher && (
        <Modal
          title={`Salary History — ${selectedTeacher.user?.fullName}`}
          onClose={() => {
            setHistoryModal(false);
            setHistory([]);
            setHistorySummary(null);
          }}
        >
          {historySummary && (
            <div className="grid-3" style={{ marginBottom: "1.25rem" }}>
              <div
                style={{
                  textAlign: "center",
                  padding: "0.75rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1.1rem",
                    color: "var(--gold)",
                    fontWeight: 700,
                  }}
                >
                  ${historySummary.totalEarn?.toLocaleString() || 0}
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    color: "var(--text-muted)",
                    fontFamily: "'Cinzel',serif",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginTop: "0.2rem",
                  }}
                >
                  Total Billed
                </div>
              </div>
              <div
                style={{
                  textAlign: "center",
                  padding: "0.75rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1.1rem",
                    color: "var(--teal)",
                    fontWeight: 700,
                  }}
                >
                  ${historySummary.totalPaid?.toLocaleString() || 0}
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    color: "var(--text-muted)",
                    fontFamily: "'Cinzel',serif",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginTop: "0.2rem",
                  }}
                >
                  Total Paid
                </div>
              </div>
              <div
                style={{
                  textAlign: "center",
                  padding: "0.75rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1.1rem",
                    color:
                      historySummary.total > 0
                        ? "var(--crimson)"
                        : "var(--teal)",
                    fontWeight: 700,
                  }}
                >
                  ${Math.abs(historySummary.total || 0).toLocaleString()}
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    color: "var(--text-muted)",
                    fontFamily: "'Cinzel',serif",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginTop: "0.2rem",
                  }}
                >
                  Outstanding
                </div>
              </div>
            </div>
          )}
          {historyLoading ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <span className="spinner" />
            </div>
          ) : history.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">◇</div>
              <div className="empty-state-text">No salary records yet</div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              {history.map((s) => {
                const rem = (s.totalSalary || 0) - (s.paidAmount || 0);
                const pct = s.totalSalary
                  ? Math.min(100, (s.paidAmount / s.totalSalary) * 100)
                  : 0;
                return (
                  <div
                    key={s.id}
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      padding: "1rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Cinzel',serif",
                          fontSize: "0.85rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        {new Date(s.month).toLocaleString("en", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <span
                        className={`badge ${S_COL[s.status] || "badge-neutral"}`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "1.5rem",
                        fontSize: "0.85rem",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <span style={{ color: "var(--text-muted)" }}>
                        Total:{" "}
                        <span style={{ color: "var(--text-primary)" }}>
                          ${s.totalSalary?.toLocaleString()}
                        </span>
                      </span>
                      <span style={{ color: "var(--text-muted)" }}>
                        Paid:{" "}
                        <span style={{ color: "var(--teal)" }}>
                          ${s.paidAmount?.toLocaleString()}
                        </span>
                      </span>
                      {rem > 0 && (
                        <span style={{ color: "var(--text-muted)" }}>
                          Left:{" "}
                          <span style={{ color: "var(--crimson)" }}>
                            ${rem.toLocaleString()}
                          </span>
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        height: 3,
                        background: "var(--bg-deep)",
                        borderRadius: 2,
                        overflow: "hidden",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: S_BAR[s.status] || "var(--gold)",
                          borderRadius: 2,
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                    {s.status !== "PAID" && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => openUpdate(s)}
                      >
                        + Add Payment
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Modal>
      )}

      {/* Update Payment Modal */}
      {updateModal && selectedSalary && (
        <Modal
          title="Add Payment"
          onClose={() => setUpdateModal(false)}
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setUpdateModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? "Processing..." : "Add Payment"}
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
              Outstanding
            </span>
            <span
              style={{
                color: "var(--crimson)",
                fontFamily: "'Cinzel',serif",
                fontWeight: 700,
              }}
            >
              $
              {(
                (selectedSalary.totalSalary || 0) -
                (selectedSalary.paidAmount || 0)
              ).toLocaleString()}
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">Payment Amount ($)</label>
            <input
              className="form-input"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount to pay now"
              value={updateForm.paidAmount}
              onChange={(e) => setUpdateForm({ paidAmount: e.target.value })}
            />
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
            Note: This amount is added to existing paid amount cumulatively.
          </div>
        </Modal>
      )}
    </div>
  );
}
