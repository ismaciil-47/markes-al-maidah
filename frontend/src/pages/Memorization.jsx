import { useState, useEffect } from "react";
import {
  getAllMemorizationTargets,
  createMemorizationTarget,
  updateMemorizationTarget,
  deleteMemorizationTarget,
  getAllStudents,
  getAllClasses,
} from "../api";
import { parseList } from "../api/helpers";
import Modal from "../components/Modal";
import { useToast, ToastContainer } from "../components/Toast";

const STATUS_COLORS = {
  PENDING: "badge-warning",
  IN_PROGRESS: "badge-neutral",
  ACHIEVED: "badge-success",
  FAILED: "badge-danger",
};

const SURAHS = [
  "Al-Fatihah",
  "Al-Baqarah",
  "Al-Imran",
  "An-Nisa",
  "Al-Maidah",
  "Al-Anam",
  "Al-Araf",
  "Al-Anfal",
  "At-Tawbah",
  "Yunus",
  "Hud",
  "Yusuf",
  "Ar-Rad",
  "Ibrahim",
  "Al-Hijr",
  "An-Nahl",
  "Al-Isra",
  "Al-Kahf",
  "Maryam",
  "Ta-Ha",
  "Al-Anbiya",
  "Al-Hajj",
  "Al-Muminun",
  "An-Nur",
  "Al-Furqan",
  "Ash-Shuara",
  "An-Naml",
  "Al-Qasas",
  "Al-Ankabut",
  "Ar-Rum",
  "Luqman",
  "As-Sajdah",
  "Al-Ahzab",
  "Saba",
  "Fatir",
  "Ya-Sin",
  "As-Saffat",
  "Sad",
  "Az-Zumar",
  "Ghafir",
  "Fussilat",
  "Ash-Shura",
  "Az-Zukhruf",
  "Ad-Dukhan",
  "Al-Jathiyah",
  "Al-Ahqaf",
  "Muhammad",
  "Al-Fath",
  "Al-Hujurat",
  "Qaf",
  "Adh-Dhariyat",
  "At-Tur",
  "An-Najm",
  "Al-Qamar",
  "Ar-Rahman",
  "Al-Waqiah",
  "Al-Hadid",
  "Al-Mujadila",
  "Al-Hashr",
  "Al-Mumtahanah",
  "As-Saf",
  "Al-Jumuah",
  "Al-Munafiqun",
  "At-Taghabun",
  "At-Talaq",
  "At-Tahrim",
  "Al-Mulk",
  "Al-Qalam",
  "Al-Haqqah",
  "Al-Maarij",
  "Nuh",
  "Al-Jinn",
  "Al-Muzzammil",
  "Al-Muddaththir",
  "Al-Qiyamah",
  "Al-Insan",
  "Al-Mursalat",
  "An-Naba",
  "An-Naziat",
  "Abasa",
  "At-Takwir",
  "Al-Infitar",
  "Al-Mutaffifin",
  "Al-Inshiqaq",
  "Al-Buruj",
  "At-Tariq",
  "Al-Ala",
  "Al-Ghashiyah",
  "Al-Fajr",
  "Al-Balad",
  "Ash-Shams",
  "Al-Layl",
  "Ad-Duha",
  "Ash-Sharh",
  "At-Tin",
  "Al-Alaq",
  "Al-Qadr",
  "Al-Bayyinah",
  "Az-Zalzalah",
  "Al-Adiyat",
  "Al-Qariah",
  "At-Takathur",
  "Al-Asr",
  "Al-Humazah",
  "Al-Fil",
  "Quraysh",
  "Al-Maun",
  "Al-Kawthar",
  "Al-Kafirun",
  "An-Nasr",
  "Al-Masad",
  "Al-Ikhlas",
  "Al-Falaq",
  "An-Nas",
];

// createMemorizationTarget body: { studentId, startSurah, startAyah, targetSurah, targetAyah, startDate?, durationMonths? }
// updateMemorizationTarget body: { status }  ← only status can be updated
const emptyForm = {
  studentId: "",
  startSurah: "Al-Fatihah",
  startAyah: "1",
  targetSurah: "Al-Baqarah",
  targetAyah: "286",
  startDate: "",
  durationMonths: "3",
};

export default function Memorization() {
  const [targets, setTargets] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [updateModal, setUpdateModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [updateForm, setUpdateForm] = useState({ status: "IN_PROGRESS" });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [t, s, c] = await Promise.all([
        getAllMemorizationTargets(),
        getAllStudents(),
        getAllClasses(),
      ]);
      setTargets(parseList(t));
      setStudents(parseList(s));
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
    if (
      !form.studentId ||
      !form.startSurah ||
      !form.startAyah ||
      !form.targetSurah ||
      !form.targetAyah
    )
      return addToast("Fill all required fields", "error");
    setSaving(true);
    try {
      await createMemorizationTarget({
        studentId: parseInt(form.studentId),
        startSurah: form.startSurah,
        startAyah: parseInt(form.startAyah),
        targetSurah: form.targetSurah,
        targetAyah: parseInt(form.targetAyah),
        ...(form.startDate && {
          startDate: new Date(form.startDate).toISOString(),
        }),
        durationMonths: parseInt(form.durationMonths) || 3,
      });
      addToast("Memorization target created");
      setModal(null);
      setForm(emptyForm);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // updateMemorizationTarget only accepts { status }
  const handleUpdate = async () => {
    setSaving(true);
    try {
      await updateMemorizationTarget(selected.id, {
        status: updateForm.status,
      });
      addToast("Status updated");
      setUpdateModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this target?")) return;
    try {
      await deleteMemorizationTarget(id);
      addToast("Target deleted");
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const openUpdate = (t) => {
    setSelected(t);
    setUpdateForm({ status: t.status });
    setUpdateModal(true);
  };

  const filtered = (
    filterStatus === "ALL"
      ? targets
      : targets.filter((t) => t.status === filterStatus)
  ).filter((t) =>
    (t.student?.user?.fullName || "")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const counts = ["PENDING", "IN_PROGRESS", "ACHIEVED", "FAILED"].reduce(
    (a, s) => ({ ...a, [s]: targets.filter((t) => t.status === s).length }),
    {},
  );

  const calcProgress = (t) => {
    const si = SURAHS.indexOf(t.startSurah),
      ti = SURAHS.indexOf(t.targetSurah),
      ci = SURAHS.indexOf(t.currentSurah || t.startSurah);
    if (si < 0 || ti <= si) return 0;
    return Math.min(
      100,
      Math.max(0, Math.round(((ci - si) / (ti - si)) * 100)),
    );
  };

  const isOverdue = (t) =>
    t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "ACHIEVED";

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <h1 className="page-title">Memorization Targets</h1>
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
              placeholder="Search student..."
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
            + New Target
          </button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="tabs" style={{ marginBottom: "1.5rem" }}>
        {["ALL", "PENDING", "IN_PROGRESS", "ACHIEVED", "FAILED"].map((s) => (
          <button
            key={s}
            className={`tab ${filterStatus === s ? "active" : ""}`}
            onClick={() => setFilterStatus(s)}
          >
            {s.replace("_", " ")} {s !== "ALL" && `(${counts[s] || 0})`}
          </button>
        ))}
      </div>

      {/* Summary stats */}
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        {[
          { label: "Pending", value: counts.PENDING || 0, color: "#f59e0b" },
          {
            label: "In Progress",
            value: counts.IN_PROGRESS || 0,
            color: "var(--teal)",
          },
          {
            label: "Achieved",
            value: counts.ACHIEVED || 0,
            color: "var(--gold)",
          },
          {
            label: "Failed",
            value: counts.FAILED || 0,
            color: "var(--crimson)",
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-value" style={{ color, fontSize: "2rem" }}>
              {value}
            </div>
            <div className="stat-label">{label}</div>
            <div
              className="separator"
              style={{
                background: `linear-gradient(90deg,${color},transparent)`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Grid of target cards */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">☽</div>
          <div className="empty-state-text">No memorization targets found</div>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((t) => {
            const progress = calcProgress(t);
            const overdue = isOverdue(t);
            return (
              <div key={t.id} className="card" style={{ position: "relative" }}>
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "0.75rem",
                  }}
                >
                  <span
                    className={`badge ${STATUS_COLORS[t.status] || "badge-neutral"}`}
                  >
                    {t.status?.replace("_", " ")}
                  </span>
                  {overdue && (
                    <span
                      className="badge badge-danger"
                      style={{ fontSize: "0.6rem" }}
                    >
                      OVERDUE
                    </span>
                  )}
                </div>

                {/* Student */}
                <div
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "0.95rem",
                    color: "var(--gold)",
                    marginBottom: "0.2rem",
                  }}
                >
                  {t.student?.user?.fullName || `Student #${t.studentId}`}
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    marginBottom: "1rem",
                  }}
                >
                  {t.student?.class?.name || ""}
                </div>

                {/* Surah range */}
                <div
                  style={{
                    background: "var(--bg-surface)",
                    borderRadius: "var(--radius)",
                    padding: "0.65rem",
                    marginBottom: "0.85rem",
                    fontSize: "0.85rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.25rem",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "0.62rem",
                        color: "var(--text-muted)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                      }}
                    >
                      From
                    </span>
                    <span
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "0.62rem",
                        color: "var(--text-muted)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                      }}
                    >
                      To
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {t.startSurah} :{t.startAyah}
                    </span>
                    <span style={{ color: "var(--gold)" }}>→</span>
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {t.targetSurah} :{t.targetAyah}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: "0.75rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.3rem",
                      fontSize: "0.75rem",
                    }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>
                      {t.currentSurah
                        ? `Current: ${t.currentSurah} :${t.currentAyah}`
                        : "Not started"}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Cinzel',serif",
                        color: "var(--gold)",
                      }}
                    >
                      {progress}%
                    </span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      background: "var(--bg-surface)",
                      borderRadius: 2,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background:
                          t.status === "ACHIEVED"
                            ? "var(--teal)"
                            : t.status === "FAILED"
                              ? "var(--crimson)"
                              : "var(--gold)",
                        borderRadius: 2,
                        transition: "width 0.3s",
                      }}
                    />
                  </div>
                </div>

                {/* Due date */}
                {t.dueDate && (
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: overdue ? "var(--crimson)" : "var(--text-muted)",
                      marginBottom: "0.85rem",
                      fontFamily: "'Cinzel',serif",
                    }}
                  >
                    Due: {new Date(t.dueDate).toLocaleDateString()}
                  </div>
                )}

                {/* Duration */}
                {t.durationMonths && (
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.85rem",
                    }}
                  >
                    Duration: {t.durationMonths} months
                  </div>
                )}

                {/* Actions */}
                <div className="action-group">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openUpdate(t)}
                  >
                    Update Status
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(t.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {modal === "create" && (
        <Modal
          title="Create Memorization Target"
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
                {saving ? "Creating..." : "Create Target"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">
              Student <span style={{ color: "var(--crimson)" }}>*</span>
            </label>
            <select
              className="form-select"
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            >
              <option value="">— Select Student —</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user?.fullName} (ID:{s.id})
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                fontFamily: "'Cinzel',serif",
                fontSize: "0.68rem",
                color: "var(--gold)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              Starting Point
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  Start Surah <span style={{ color: "var(--crimson)" }}>*</span>
                </label>
                <select
                  className="form-select"
                  value={form.startSurah}
                  onChange={(e) =>
                    setForm({ ...form, startSurah: e.target.value })
                  }
                >
                  {SURAHS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Start Ayah <span style={{ color: "var(--crimson)" }}>*</span>
                </label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  value={form.startAyah}
                  onChange={(e) =>
                    setForm({ ...form, startAyah: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                fontFamily: "'Cinzel',serif",
                fontSize: "0.68rem",
                color: "var(--teal)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              Target
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  Target Surah{" "}
                  <span style={{ color: "var(--crimson)" }}>*</span>
                </label>
                <select
                  className="form-select"
                  value={form.targetSurah}
                  onChange={(e) =>
                    setForm({ ...form, targetSurah: e.target.value })
                  }
                >
                  {SURAHS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Target Ayah <span style={{ color: "var(--crimson)" }}>*</span>
                </label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  value={form.targetAyah}
                  onChange={(e) =>
                    setForm({ ...form, targetAyah: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Date (optional)</label>
              <input
                className="form-input"
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (months)</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="24"
                value={form.durationMonths}
                onChange={(e) =>
                  setForm({ ...form, durationMonths: e.target.value })
                }
              />
              <div
                style={{
                  fontSize: "0.72rem",
                  color: "var(--text-muted)",
                  marginTop: "0.25rem",
                }}
              >
                Default: 3 months
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Update Status Modal */}
      {updateModal && selected && (
        <Modal
          title="Update Status"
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
                {saving ? "Saving..." : "Update Status"}
              </button>
            </>
          }
        >
          <div
            style={{
              marginBottom: "1rem",
              padding: "0.75rem 1rem",
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              fontSize: "0.88rem",
              color: "var(--text-secondary)",
            }}
          >
            <strong style={{ color: "var(--gold)" }}>
              {selected.student?.user?.fullName}
            </strong>
            <br />
            {selected.startSurah} :{selected.startAyah} → {selected.targetSurah}{" "}
            :{selected.targetAyah}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.6rem",
            }}
          >
            {["PENDING", "IN_PROGRESS", "ACHIEVED", "FAILED"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setUpdateForm({ status: s })}
                style={{
                  padding: "0.75rem",
                  border: `1px solid ${updateForm.status === s ? "var(--gold)" : "var(--border)"}`,
                  borderRadius: "var(--radius)",
                  background:
                    updateForm.status === s
                      ? "rgba(200,169,110,0.1)"
                      : "var(--bg-surface)",
                  color:
                    updateForm.status === s
                      ? "var(--gold)"
                      : "var(--text-secondary)",
                  cursor: "pointer",
                  fontFamily: "'Cinzel',serif",
                  fontSize: "0.72rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  transition: "all 0.15s",
                }}
              >
                {s.replace("_", " ")} {updateForm.status === s && "✓"}
              </button>
            ))}
          </div>
          <div
            style={{
              marginTop: "0.75rem",
              padding: "0.6rem",
              background: "rgba(200,169,110,0.05)",
              borderRadius: "var(--radius)",
              fontSize: "0.78rem",
              color: "var(--text-muted)",
            }}
          >
            Note: Only the status can be updated. Progress is calculated
            automatically by the system.
          </div>
        </Modal>
      )}
    </div>
  );
}
