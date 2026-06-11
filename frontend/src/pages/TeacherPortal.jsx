import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast, ToastContainer } from "../components/Toast";
import Modal from "../components/Modal";
import {
  markAttendanceStudent,
  createResult,
  getAllExams,
  createSubcis,
  updateSubcis,
  deleteSubcis,
  createMemorizationTarget,
  updateMemorizationTarget,
} from "../api";
import { parseList } from "../api/helpers";

const BASE = "http://localhost:8081/api";
const getToken = () => localStorage.getItem("token");
const tFetch = async (path) => {
  const r = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "Error");
  return d;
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
const JUZ = Array.from({ length: 30 }, (_, i) => `Juz ${i + 1}`);

const Stat = ({ label, value, color = "var(--gold)" }) => (
  <div className="stat-card">
    <div className="stat-value" style={{ color, fontSize: "2rem" }}>
      {value}
    </div>
    <div className="stat-label">{label}</div>
    <div
      className="separator"
      style={{ background: `linear-gradient(90deg,${color},transparent)` }}
    />
  </div>
);

export default function TeacherPortal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();
  const [tab, setTab] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [classes, setClasses] = useState([]);
  const [halaqas, setHalaqas] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [salary, setSalary] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [classStudents, setClassStudents] = useState([]);
  const [classAttendance, setClassAttendance] = useState([]);
  const [classExams, setClassExams] = useState([]);
  const [classResults, setClassResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [attForm, setAttForm] = useState({
    studentId: "",
    classId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
  });
  const [resultForm, setResultForm] = useState({
    examId: "",
    studentId: "",
    marks: "",
  });
  const [subcisForm, setSubcisForm] = useState({
    studentIds: "",
    halaqaId: "",
    juz: "Juz 1",
  });
  const [memoForm, setMemoForm] = useState({
    studentId: "",
    startSurah: "Al-Fatihah",
    startAyah: "1",
    targetSurah: "Al-Baqarah",
    targetAyah: "286",
    durationMonths: "3",
  });
  const [allExams, setAllExams] = useState([]);
  const [searchStu, setSearchStu] = useState("");

  const [allTeacherStudents, setAllTeacherStudents] = useState([]);

  const load = async (section) => {
    setLoading(true);
    try {
      if (section === "dashboard") {
        const d = await tFetch("/teachers/me/dashboard");
        setDashboard(d);
      }
      if (section === "classes") {
        const d = await tFetch("/teachers/me/classes");
        setClasses(d);
      }
      if (section === "halaqas") {
        const d = await tFetch("/teachers/me/halaqas");
        setHalaqas(d);
      }
      if (section === "students") {
        const d = await tFetch(
          `/teachers/me/students${searchStu ? `?search=${searchStu}` : ""}`,
        );
        setStudents(d);
        setAllTeacherStudents(parseList(d));
      }
      if (section === "schedule") {
        const d = await tFetch("/teachers/me/schedule");
        setSchedule(d);
      }
      if (section === "salary") {
        const d = await tFetch("/teachers/me/salary");
        setSalary(d);
      }
      if (section === "attendance") {
        const d = await tFetch("/teachers/me/attendance");
        setAttendance(d);
      }
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  const loadClassDetail = async (cls) => {
    setSelectedClass(cls);
    setTab("classDetail");
    setLoading(true);
    try {
      const [stu, att, exams, results] = await Promise.allSettled([
        tFetch(`/teachers/me/class/${cls.id}/students`),
        tFetch(`/teachers/me/class/${cls.id}/attendance`),
        tFetch(`/teachers/me/class/${cls.id}/exams`),
        tFetch(`/teachers/me/class/${cls.id}/results`),
      ]);

      setClassStudents(parseList(stu.value));
      setClassAttendance(parseList(att.value));
      setClassExams(parseList(exams.value));
      setClassResults(parseList(results.value));
    } catch (e) {
      addToast("Error loading class details", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    getAllExams()
      .then((r) => setAllExams(parseList(r)))
      .catch(() => {});

    // Rur dhamaan ardayda
    tFetch("/teachers/me/students")
      .then((d) => setAllTeacherStudents(parseList(d)))
      .catch(() => {});

    // Rur dhamaan halaqada si loogu isticmaalo modal-ada
    tFetch("/teachers/me/halaqas")
      .then((d) => setHalaqas(d))
      .catch(() => {});

    // Rur dhamaan fasalada si loogu isticmaalo modal-ada
    tFetch("/teachers/me/classes")
      .then((d) => setClasses(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab !== "classDetail") {
      load(tab);
    }
  }, [tab, searchStu]);

  const handleMarkAttendance = async () => {
    if (!attForm.studentId || !attForm.classId)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await markAttendanceStudent({
        studentId: parseInt(attForm.studentId),
        classId: parseInt(attForm.classId),
        date: new Date(attForm.date).toISOString(),
        status: attForm.status,
      });
      addToast("Attendance marked");
      setModal(null);
      if (selectedClass) loadClassDetail(selectedClass);
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleAddResult = async () => {
    if (!resultForm.examId || !resultForm.studentId || !resultForm.marks)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await createResult({
        examId: parseInt(resultForm.examId),
        studentId: parseInt(resultForm.studentId),
        marks: parseInt(resultForm.marks),
      });
      addToast("Result added");
      setModal(null);
      if (selectedClass) loadClassDetail(selectedClass);
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleCreateSubcis = async () => {
    if (!subcisForm.halaqaId) return addToast("Select a halaqa", "error");
    const ids = subcisForm.studentIds
      .split(",")
      .map((x) => parseInt(x.trim()))
      .filter((n) => !isNaN(n));
    if (!ids.length) return addToast("Select at least one student", "error");
    setSaving(true);
    try {
      await createSubcis({
        studentId: ids,
        halaqaId: parseInt(subcisForm.halaqaId),
        juz: subcisForm.juz,
      });
      addToast("Subcis session created");
      setModal(null);
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleCreateMemo = async () => {
    if (!memoForm.studentId) return addToast("Select a student", "error");
    setSaving(true);
    try {
      await createMemorizationTarget({
        studentId: parseInt(memoForm.studentId),
        startSurah: memoForm.startSurah,
        startAyah: parseInt(memoForm.startAyah),
        targetSurah: memoForm.targetSurah,
        targetAyah: parseInt(memoForm.targetAyah),
        durationMonths: parseInt(memoForm.durationMonths) || 3,
      });
      addToast("Memorization target created");
      setModal(null);
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const TABS = [
    { key: "dashboard", label: "Dashboard", icon: "⊞" },
    { key: "classes", label: "My Classes", icon: "▦" },
    { key: "halaqas", label: "My Halaqas", icon: "◉" },
    { key: "students", label: "My Students", icon: "◎" },
    { key: "schedule", label: "Schedule", icon: "⊡" },
    { key: "salary", label: "My Salary", icon: "✧" },
    { key: "attendance", label: "My Attendance", icon: "✓" },
  ];

  const dbData = dashboard?.data || dashboard || {};
  const stats = dbData.stats || {};
  const teacherClasses = parseList(dbData.teacher?.classes || dbData.classes);
  const teacherHalaqas = parseList(dbData.teacher?.halaqas || dbData.halaqas);

  const classesList = parseList(classes);
  const halaqasList = parseList(halaqas);
  const studentsList = parseList(students);
  const scheduleList = parseList(schedule);

  const salaryData = parseList(salary);
  const salarySummary = salary?.summary || {};

  const attendanceData = parseList(attendance);
  const attendanceSummary = attendance?.summary || {};

  const selectedExamObj = allExams.find(
    (e) => String(e.id) === String(resultForm.examId),
  );
  const filteredExamStudents = selectedExamObj?.classId
    ? allTeacherStudents.filter(
        (s) => String(s.classId) === String(selectedExamObj.classId),
      )
    : allTeacherStudents;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />

      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Teacher Portal</h1>
          <div
            style={{
              fontSize: "0.82rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            {dbData.teacher?.user?.fullName || user?.fullName}
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setAttForm({
                studentId: "",
                classId: "",
                date: new Date().toISOString().slice(0, 10),
                status: "PRESENT",
              });
              setModal("attendance");
            }}
          >
            ✓ Mark Attendance
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setResultForm({ examId: "", studentId: "", marks: "" });
              setModal("result");
            }}
          >
            + Add Result
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setSubcisForm({ studentIds: "", halaqaId: "", juz: "Juz 1" });
              setModal("subcis");
            }}
          >
            ☽ Subcis
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              setMemoForm({
                studentId: "",
                startSurah: "Al-Fatihah",
                startAyah: "1",
                targetSurah: "Al-Baqarah",
                targetAyah: "286",
                durationMonths: "3",
              });
              setModal("memo");
            }}
          >
            ◈ Memory Target
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="tabs"
        style={{ marginBottom: "1.5rem", overflowX: "auto" }}
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
        {tab === "classDetail" && selectedClass && (
          <button
            className="tab active"
            style={{
              flexShrink: 0,
              color: "var(--teal)",
              borderBottomColor: "var(--teal)",
            }}
          >
            ▦ {selectedClass.name}
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spinner" />
        </div>
      ) : (
        <>
          {/* Dashboard */}
          {tab === "dashboard" && (
            <div>
              <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                <Stat
                  label="My Classes"
                  value={stats.classCount || 0}
                  color="var(--gold)"
                />
                <Stat
                  label="My Halaqas"
                  value={stats.halaqaCount || 0}
                  color="var(--teal)"
                />
                <Stat
                  label="Total Students"
                  value={stats.studentCount || 0}
                  color="#a78bfa"
                />
                <Stat
                  label="Pending Subcis"
                  value={stats.pendingSubcis || stats.pendingSubac || 0}
                  color="var(--crimson)"
                />
              </div>
              <div className="grid-2">
                <div className="card">
                  <div className="card-header">My Classes</div>
                  {teacherClasses.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.65rem 0",
                        borderBottom: "1px solid rgba(200,169,110,0.08)",
                        cursor: "pointer",
                      }}
                      onClick={() => loadClassDetail(c)}
                    >
                      <div>
                        <div
                          style={{
                            fontWeight: 500,
                            color: "var(--gold)",
                            fontFamily: "'Cinzel',serif",
                            fontSize: "0.88rem",
                          }}
                        >
                          {c.name}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {c._count?.students || 0} students ·{" "}
                          {c._count?.halaqas || 0} halaqas
                        </div>
                      </div>
                      <span
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.8rem",
                        }}
                      >
                        →
                      </span>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div className="card-header">My Halaqas</div>
                  {teacherHalaqas.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.65rem 0",
                        borderBottom: "1px solid rgba(200,169,110,0.08)",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontWeight: 500,
                            color: "var(--teal)",
                            fontSize: "0.88rem",
                          }}
                        >
                          {h.name}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {h._count?.students || 0} students
                        </div>
                      </div>
                      <span className="badge badge-neutral">
                        {h._count?.subac || h._count?.subcis || 0} subcis
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* My Classes */}
          {tab === "classes" && (
            <div className="grid-3">
              {classesList.length === 0 ? (
                <div style={{ gridColumn: "1/-1" }}>
                  <div className="empty-state">
                    <div className="empty-state-icon">▦</div>
                    <div className="empty-state-text">No classes assigned</div>
                  </div>
                </div>
              ) : (
                classesList.map((c) => (
                  <div
                    key={c.id}
                    className="card"
                    style={{ cursor: "pointer", transition: "transform 0.15s" }}
                    onClick={() => loadClassDetail(c)}
                  >
                    <div
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "1rem",
                        color: "var(--gold)",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {c.name}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "1rem",
                        fontSize: "0.82rem",
                        color: "var(--text-secondary)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      <span>Students: {c._count?.students || 0}</span>
                      <span>Halaqas: {c._count?.halaqas || 0}</span>
                      <span>Exams: {c._count?.exams || 0}</span>
                    </div>
                    {c.schedules?.length > 0 && (
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        Next:{" "}
                        {new Date(
                          c.schedules[0].startTime,
                        ).toLocaleDateString()}{" "}
                        — {c.schedules[0].subject}
                      </div>
                    )}
                    <div
                      style={{
                        marginTop: "0.75rem",
                        display: "flex",
                        gap: "0.4rem",
                      }}
                    >
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadClassDetail(c);
                        }}
                      >
                        View Detail
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAttForm({ ...attForm, classId: String(c.id) });
                          setModal("attendance");
                        }}
                      >
                        Mark Att.
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Class Detail */}
          {tab === "classDetail" && selectedClass && (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1.5rem",
                }}
              >
                <button
                  className="btn btn-secondary"
                  style={{ padding: "0.4rem 0.85rem" }}
                  onClick={() => setTab("classes")}
                >
                  ← Back
                </button>
                <h2
                  style={{
                    fontFamily: "'Cinzel',serif",
                    color: "var(--gold)",
                    fontSize: "1.1rem",
                  }}
                >
                  {selectedClass.name}
                </h2>
                <div
                  style={{ display: "flex", gap: "0.5rem", marginLeft: "auto" }}
                >
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setAttForm({
                        ...attForm,
                        classId: String(selectedClass.id),
                      });
                      setModal("attendance");
                    }}
                  >
                    Mark Attendance
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setModal("result")}
                  >
                    Add Result
                  </button>
                </div>
              </div>

              <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                <Stat
                  label="Students"
                  value={classStudents.length}
                  color="var(--gold)"
                />
                <Stat
                  label="Attendance Records"
                  value={classAttendance.length}
                  color="var(--teal)"
                />
                <Stat label="Exams" value={classExams.length} color="#a78bfa" />
                <Stat
                  label="Result Entries"
                  value={classResults.reduce(
                    (s, e) => s + (e.results?.length || 0),
                    0,
                  )}
                  color="var(--gold-light)"
                />
              </div>

              <div
                className="card"
                style={{ padding: 0, marginBottom: "1.5rem" }}
              >
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Gender</th>
                        <th>Halaqa</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classStudents.length === 0 ? (
                        <tr>
                          <td colSpan={6}>
                            <div className="empty-state">
                              <div className="empty-state-text">
                                No students in this class
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        classStudents.map((s, i) => (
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
                                <div className="avatar">
                                  {(s.user?.fullName || "?")[0]}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 500 }}>
                                    {s.user?.fullName}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "0.7rem",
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
                              {s.user?.email}
                            </td>
                            <td>
                              <span
                                className={`badge ${s.gender === "MALE" ? "badge-neutral" : "badge-warning"}`}
                              >
                                {s.gender}
                              </span>
                            </td>
                            <td style={{ color: "var(--text-secondary)" }}>
                              {s.halaqa?.name || "—"}
                            </td>
                            <td>
                              <span
                                className={`badge ${s.active ? "badge-success" : "badge-danger"}`}
                              >
                                {s.active ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent attendance */}
              {classAttendance.length > 0 && (
                <div
                  className="card"
                  style={{ padding: 0, marginBottom: "1.5rem" }}
                >
                  <div
                    style={{
                      padding: "0.85rem 1.25rem",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <span
                      className="card-header"
                      style={{ margin: 0, padding: 0, border: 0 }}
                    >
                      Recent Attendance
                    </span>
                  </div>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classAttendance.slice(0, 15).map((a) => (
                          <tr key={a.id}>
                            <td>{a.student?.user?.fullName || "—"}</td>
                            <td
                              style={{
                                color: "var(--text-secondary)",
                                fontSize: "0.82rem",
                              }}
                            >
                              {new Date(a.date).toLocaleDateString()}
                            </td>
                            <td>
                              <span
                                className={`badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}`}
                              >
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* My Halaqas */}
          {tab === "halaqas" && (
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Halaqa</th>
                      <th>Class</th>
                      <th>Leader</th>
                      <th>Students</th>
                      <th>Subcis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {halaqasList.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <div className="empty-state-icon">◉</div>
                            <div className="empty-state-text">
                              No halaqas assigned
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      halaqasList.map((h, i) => (
                        <tr key={h.id}>
                          <td
                            style={{
                              color: "var(--text-muted)",
                              fontSize: "0.82rem",
                            }}
                          >
                            {i + 1}
                          </td>
                          <td
                            style={{
                              color: "var(--teal)",
                              fontFamily: "'Cinzel',serif",
                              fontWeight: 500,
                            }}
                          >
                            {h.name}
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {h.class?.name || "—"}
                          </td>
                          <td>
                            {h.leader?.user?.fullName ? (
                              <span className="badge badge-success">
                                {h.leader.user.fullName}
                              </span>
                            ) : (
                              <span className="badge badge-neutral">None</span>
                            )}
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {h._count?.students || 0}
                          </td>
                          <td>
                            <span className="badge badge-warning">
                              {h._count?.subac || h._count?.subcis || 0} pending
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* My Students */}
          {tab === "students" && (
            <div>
              <div style={{ marginBottom: "1rem" }}>
                <div className="search-bar" style={{ maxWidth: 300 }}>
                  <span className="search-icon">⊕</span>
                  <input
                    placeholder="Search students..."
                    value={searchStu}
                    onChange={(e) => setSearchStu(e.target.value)}
                  />
                </div>
              </div>
              <div className="card" style={{ padding: 0 }}>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student</th>
                        <th>Class</th>
                        <th>Halaqa</th>
                        <th>Gender</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentsList.length === 0 ? (
                        <tr>
                          <td colSpan={6}>
                            <div className="empty-state">
                              <div className="empty-state-icon">◎</div>
                              <div className="empty-state-text">
                                No students found
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        studentsList.map((s, i) => (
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
                                <div className="avatar">
                                  {(s.user?.fullName || "?")[0]}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 500 }}>
                                    {s.user?.fullName}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "0.7rem",
                                      color: "var(--text-muted)",
                                    }}
                                  >
                                    {s.user?.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td style={{ color: "var(--text-secondary)" }}>
                              {s.class?.name || "—"}
                            </td>
                            <td style={{ color: "var(--text-secondary)" }}>
                              {s.halaqa?.name || "—"}
                            </td>
                            <td>
                              <span
                                className={`badge ${s.gender === "MALE" ? "badge-neutral" : "badge-warning"}`}
                              >
                                {s.gender}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge ${s.active ? "badge-success" : "badge-danger"}`}
                              >
                                {s.active ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Schedule */}
          {tab === "schedule" && (
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject</th>
                      <th>Class</th>
                      <th>Start</th>
                      <th>End</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleList.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <div className="empty-state">
                            <div className="empty-state-text">
                              No schedule assigned
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      scheduleList.map((s, i) => (
                        <tr key={s.id}>
                          <td
                            style={{
                              color: "var(--text-muted)",
                              fontSize: "0.82rem",
                            }}
                          >
                            {i + 1}
                          </td>
                          <td style={{ color: "var(--gold)", fontWeight: 500 }}>
                            {s.subject}
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {s.class?.name || "—"}
                          </td>
                          <td
                            style={{
                              color: "var(--teal)",
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.8rem",
                            }}
                          >
                            {new Date(s.startTime).toLocaleString()}
                          </td>
                          <td
                            style={{
                              color: "var(--text-muted)",
                              fontFamily: "'Cinzel',serif",
                              fontSize: "0.8rem",
                            }}
                          >
                            {new Date(s.endTime).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Salary */}
          {tab === "salary" && (
            <div>
              {salarySummary && (
                <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
                  <Stat
                    label="Total Earned"
                    value={`$${(salarySummary.totalEarned || 0).toLocaleString()}`}
                    color="var(--gold)"
                  />
                  <Stat
                    label="Total Received"
                    value={`$${(salarySummary.totalReceived || 0).toLocaleString()}`}
                    color="var(--teal)"
                  />
                  <Stat
                    label="Outstanding"
                    value={`$${(salarySummary.outstanding || 0).toLocaleString()}`}
                    color={
                      salarySummary.outstanding > 0
                        ? "var(--crimson)"
                        : "var(--teal)"
                    }
                  />
                </div>
              )}
              <div className="card" style={{ padding: 0 }}>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Month</th>
                        <th>Total</th>
                        <th>Paid</th>
                        <th>Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaryData.length === 0 ? (
                        <tr>
                          <td colSpan={6}>
                            <div className="empty-state">
                              <div className="empty-state-text">
                                No salary records found
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        salaryData.map((s, i) => {
                          const rem =
                            (s.totalSalary || 0) - (s.paidAmount || 0);
                          return (
                            <tr key={s.id}>
                              <td
                                style={{
                                  color: "var(--text-muted)",
                                  fontSize: "0.82rem",
                                }}
                              >
                                {i + 1}
                              </td>
                              <td
                                style={{
                                  fontFamily: "'Cinzel',serif",
                                  fontSize: "0.82rem",
                                  color: "var(--text-secondary)",
                                }}
                              >
                                {new Date(s.month).toLocaleString("en", {
                                  month: "long",
                                  year: "numeric",
                                })}
                              </td>
                              <td
                                style={{
                                  fontFamily: "'Cinzel',serif",
                                  color: "var(--text-primary)",
                                }}
                              >
                                ${(s.totalSalary || 0).toLocaleString()}
                              </td>
                              <td
                                style={{
                                  fontFamily: "'Cinzel',serif",
                                  color: "var(--teal)",
                                }}
                              >
                                ${(s.paidAmount || 0).toLocaleString()}
                              </td>
                              <td
                                style={{
                                  color:
                                    rem > 0 ? "var(--crimson)" : "var(--teal)",
                                  fontFamily: "'Cinzel',serif",
                                }}
                              >
                                ${rem.toLocaleString()}
                              </td>
                              <td>
                                <span
                                  className={`badge ${s.status === "PAID" ? "badge-success" : s.status === "PARTIAL" ? "badge-warning" : "badge-danger"}`}
                                >
                                  {s.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* My Attendance */}
          {tab === "attendance" && (
            <div>
              {attendanceSummary && (
                <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
                  <Stat
                    label="Total Days"
                    value={attendanceSummary.total || 0}
                    color="var(--gold)"
                  />
                  <Stat
                    label="Present"
                    value={attendanceSummary.present || 0}
                    color="var(--teal)"
                  />
                  <Stat
                    label="Absent"
                    value={attendanceSummary.absent || 0}
                    color="var(--crimson)"
                  />
                  <Stat
                    label="Rate"
                    value={`${attendanceSummary.percentage || 0}%`}
                    color={
                      parseFloat(attendanceSummary.percentage) >= 80
                        ? "var(--teal)"
                        : "#f59e0b"
                    }
                  />
                </div>
              )}
              <div className="card" style={{ padding: 0 }}>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Day</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceData.length === 0 ? (
                        <tr>
                          <td colSpan={3}>
                            <div className="empty-state">
                              <div className="empty-state-text">
                                No attendance records found
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        attendanceData.map((a) => (
                          <tr key={a.id}>
                            <td style={{ color: "var(--text-secondary)" }}>
                              {new Date(a.date).toLocaleDateString("en", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </td>
                            <td
                              style={{
                                color: "var(--text-muted)",
                                fontSize: "0.82rem",
                              }}
                            >
                              {new Date(a.date).toLocaleDateString("en", {
                                weekday: "long",
                              })}
                            </td>
                            <td>
                              <span
                                className={`badge ${a.status === "PRESENT" ? "badge-success" : "danger"}`}
                              >
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mark Attendance Modal */}
      {modal === "attendance" && (
        <Modal
          title="Mark Student Attendance"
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
                onClick={handleMarkAttendance}
                disabled={saving}
              >
                {saving ? "Marking..." : "Mark"}
              </button>
            </>
          }
        >
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Class</label>
              <select
                className="form-select"
                value={attForm.classId}
                onChange={(e) =>
                  setAttForm({ ...attForm, classId: e.target.value })
                }
              >
                <option value="">— Select Class —</option>
                {classesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Student</label>
              <select
                className="form-select"
                value={attForm.studentId}
                onChange={(e) =>
                  setAttForm({ ...attForm, studentId: e.target.value })
                }
              >
                <option value="">— Select Student —</option>
                {allTeacherStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user?.fullName || `Student #${s.id}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={attForm.date}
                onChange={(e) =>
                  setAttForm({ ...attForm, date: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={attForm.status}
                onChange={(e) =>
                  setAttForm({ ...attForm, status: e.target.value })
                }
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Result Modal */}
      {modal === "result" && (
        <Modal
          title="Add Exam Result"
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
                onClick={handleAddResult}
                disabled={saving}
              >
                {saving ? "Adding..." : "Add Result"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Exam</label>
            <select
              className="form-select"
              value={resultForm.examId}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  examId: e.target.value,
                  studentId: "",
                })
              }
            >
              <option value="">— Select Exam —</option>
              {allExams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.class?.name || "No Class"})
                </option>
              ))}
            </select>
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
                disabled={!resultForm.examId}
              >
                <option value="">— Select Student —</option>
                {filteredExamStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user?.fullName || `ID: ${s.id}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Marks (0–100)</label>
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
        </Modal>
      )}

      {/* Create Subcis Modal */}
      {modal === "subcis" &&
        (() => {
          const filteredStudentsList = allTeacherStudents.filter(
            (s) =>
              String(s.halaqaId || s.halaqa?.id) ===
              String(subcisForm.halaqaId),
          );

          const handleCheckboxChange = (studentId, checked) => {
            let currentIds = subcisForm.studentIds
              ? subcisForm.studentIds
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean)
              : [];

            if (checked) {
              if (!currentIds.includes(String(studentId))) {
                currentIds.push(String(studentId));
              }
            } else {
              currentIds = currentIds.filter((id) => id !== String(studentId));
            }

            setSubcisForm({ ...subcisForm, studentIds: currentIds.join(",") });
          };

          return (
            <Modal
              title="New Subcis Session"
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
                    onClick={handleCreateSubcis}
                    disabled={saving}
                  >
                    {saving ? "Creating..." : "Create"}
                  </button>
                </>
              }
            >
              <div className="form-group">
                <label className="form-label">Halaqa</label>
                <select
                  className="form-select"
                  value={subcisForm.halaqaId}
                  onChange={(e) =>
                    setSubcisForm({
                      ...subcisForm,
                      halaqaId: e.target.value,
                      studentIds: "",
                    })
                  }
                >
                  <option value="">— Select Halaqa —</option>
                  {halaqasList.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              {subcisForm.halaqaId && (
                <div className="form-group">
                  <label
                    className="form-label"
                    style={{ marginBottom: "0.5rem", display: "block" }}
                  >
                    Select Students Subcing
                  </label>
                  {filteredStudentsList.length === 0 ? (
                    <div
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.85rem",
                        fontStyle: "italic",
                      }}
                    >
                      No students found in this halaqa.
                    </div>
                  ) : (
                    <div
                      style={{
                        maxHeight: "180px",
                        overflowY: "auto",
                        border: "1px solid rgba(200,169,110,0.15)",
                        borderRadius: "4px",
                        padding: "0.5rem",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.5rem",
                        backgroundColor: "rgba(0,0,0,0.1)",
                      }}
                    >
                      {filteredStudentsList.map((s) => {
                        const isChecked = subcisForm.studentIds
                          ? subcisForm.studentIds
                              .split(",")
                              .includes(String(s.id))
                          : false;
                        return (
                          <label
                            key={s.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              cursor: "pointer",
                              fontSize: "0.9rem",
                              padding: "0.25rem",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              style={{
                                width: "16px",
                                height: "16px",
                                accentColor: "var(--gold)",
                              }}
                              onChange={(e) =>
                                handleCheckboxChange(s.id, e.target.checked)
                              }
                            />
                            <span>
                              {s.user?.fullName || `Student #${s.id}`}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Juz</label>
                <select
                  className="form-select"
                  value={subcisForm.juz}
                  onChange={(e) =>
                    setSubcisForm({ ...subcisForm, juz: e.target.value })
                  }
                >
                  {JUZ.map((j) => (
                    <option key={j} value={j}>
                      {j}
                    </option>
                  ))}
                </select>
              </div>
            </Modal>
          );
        })()}

      {/* Create Memorization Target Modal */}
      {modal === "memo" && (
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
                onClick={handleCreateMemo}
                disabled={saving}
              >
                {saving ? "Creating..." : "Create"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Student</label>
            <select
              className="form-select"
              value={memoForm.studentId}
              onChange={(e) =>
                setMemoForm({ ...memoForm, studentId: e.target.value })
              }
            >
              <option value="">— Select Student —</option>
              {allTeacherStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user?.fullName || `Student #${s.id}`} (ID: {s.id})
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Surah</label>
              <select
                className="form-select"
                value={memoForm.startSurah}
                onChange={(e) =>
                  setMemoForm({ ...memoForm, startSurah: e.target.value })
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
              <label className="form-label">Start Ayah</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={memoForm.startAyah}
                onChange={(e) =>
                  setMemoForm({ ...memoForm, startAyah: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Target Surah</label>
              <select
                className="form-select"
                value={memoForm.targetSurah}
                onChange={(e) =>
                  setMemoForm({ ...memoForm, targetSurah: e.target.value })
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
              <label className="form-label">Target Ayah</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={memoForm.targetAyah}
                onChange={(e) =>
                  setMemoForm({ ...memoForm, targetAyah: e.target.value })
                }
              />
            </div>
            <div className="form-group" style={{ gridColumn: "1/-1" }}>
              <label className="form-label">Duration (months)</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="24"
                value={memoForm.durationMonths}
                onChange={(e) =>
                  setMemoForm({ ...memoForm, durationMonths: e.target.value })
                }
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
