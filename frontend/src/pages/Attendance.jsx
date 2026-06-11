import { useState, useEffect } from "react";
import {
  getClassStudentsAttendance,
  markAttendanceStudent,
  updateAttendanceStudent,
  deleteAttendance,
  getAllTeachersAttendance,
  markAttendanceTeacher,
  getAllClasses,
} from "../api";
import { parseList } from "../api/helpers";
import { useToast, ToastContainer } from "../components/Toast";

const BASE = "https://markiz-management-system-server.vercel.app/api";
const getToken = () => localStorage.getItem("token");

export default function Attendance() {
  const [tab, setTab] = useState("student");
  const [classes, setClasses] = useState([]);
  const [allStudents, setAllStudents] = useState([]); // Liiska guud ee ardayda nidaamka
  const [teachersList, setTeachersList] = useState([]); // Liiska guud ee macallimiinta
  const [selectedClass, setSelectedClass] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [teacherAttendance, setTeacherAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  const [markForm, setMarkForm] = useState({
    studentId: "",
    classId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
  });
  const [teacherForm, setTeacherForm] = useState({
    teacherId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
  });
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  useEffect(() => {
    // 1. Soo aqri Fasallada
    getAllClasses()
      .then((r) => setClasses(parseList(r)))
      .catch(() => {});

    // 2. Soo aqri dhamaan Ardayda nidaamka (Badbaadada Dropdown-ka)
    fetch(`${BASE}/students`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => r.json())
      .then((d) => {
        const list = d?.data || d || [];
        setAllStudents(Array.isArray(list) ? list : []);
      })
      .catch((e) => console.error("Error loading students:", e));

    // 3. Soo aqri dhamaan Macallimiinta nidaamka (Si looga dhigo Select Options)
    fetch(`${BASE}/teachers`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => r.json())
      .then((d) => {
        const list = d?.data || d || [];
        setTeachersList(Array.isArray(list) ? list : []);
      })
      .catch((e) => console.error("Error loading teachers:", e));

    loadTeacherAtt();
  }, []);

  const loadClassAtt = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const res = await getClassStudentsAttendance(classId);
      setAttendance(parseList(res));
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  const loadTeacherAtt = async () => {
    try {
      const res = await getAllTeachersAttendance();
      setTeacherAttendance(parseList(res));
    } catch (e) {}
  };

  const handleMarkStudent = async () => {
    if (!markForm.studentId || !markForm.classId)
      return addToast("Please select class and student", "error");
    setSaving(true);
    try {
      await markAttendanceStudent({
        studentId: parseInt(markForm.studentId),
        classId: parseInt(markForm.classId),
        date: new Date(markForm.date).toISOString(),
        status: markForm.status,
      });
      addToast("Student attendance marked");
      loadClassAtt(markForm.classId);
      setMarkForm({ ...markForm, studentId: "" });
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleUpdateStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === "PRESENT" ? "ABSENT" : "PRESENT";
    try {
      await updateAttendanceStudent(id, { status: nextStatus });
      addToast("Status updated");
      loadClassAtt(selectedClass);
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    try {
      await deleteAttendance(id);
      addToast("Record deleted");
      loadClassAtt(selectedClass);
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const handleMarkTeacher = async () => {
    if (!teacherForm.teacherId) return addToast("Select Teacher", "error");
    setSaving(true);
    try {
      await markAttendanceTeacher({
        teacherId: parseInt(teacherForm.teacherId),
        date: new Date(teacherForm.date).toISOString(),
        status: teacherForm.status,
      });
      addToast("Teacher attendance marked");
      loadTeacherAtt();
      setTeacherForm({ ...teacherForm, teacherId: "" });
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  // Raadi fasalka la doortay
  const currentClassObj = classes.find(
    (c) => String(c.id) === String(selectedClass),
  );

  // Halkan wuxuu marka hore eegayaa ardayda fasalka ku xiran, haddii ay eber tahayna wuxuu keenayaa dhamaan ardayda nidaamka ku jirta si uusan dropdown-ku marnaba eber u noqon!
  const classStudentsRaw =
    currentClassObj?.Student ||
    currentClassObj?.students ||
    currentClassObj?.enrollments ||
    [];
  const classStudents =
    classStudentsRaw.length > 0 ? parseList(classStudentsRaw) : allStudents;

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
  };

  // Helper function si shaxda loogu raadiyo magaca ardayga haddii backend-ku uu undefined soo celiyo
  const getStudentName = (attendanceItem) => {
    if (attendanceItem.student?.user?.fullName)
      return attendanceItem.student.user.fullName;
    if (attendanceItem.student?.fullName)
      return attendanceItem.student.fullName;
    // Haddii backend-ku uusan include soo samayn, ka raadi allStudents array-ga weyn
    const found = allStudents.find((s) => s.id === attendanceItem.studentId);
    return (
      found?.user?.fullName ||
      found?.fullName ||
      `Student ID: #${attendanceItem.studentId}`
    );
  };

  // Helper function si shaxda loogu raadiyo magaca macallinka
  const getTeacherName = (attendanceItem) => {
    if (attendanceItem.teacher?.user?.fullName)
      return attendanceItem.teacher.user.fullName;
    if (attendanceItem.teacher?.fullName)
      return attendanceItem.teacher.fullName;
    const found = teachersList.find((t) => t.id === attendanceItem.teacherId);
    return (
      found?.user?.fullName ||
      found?.fullName ||
      `Teacher ID: #${attendanceItem.teacherId}`
    );
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Attendance Management</h1>
      </div>

      <div className="tabs" style={{ marginBottom: "1.5rem" }}>
        <button
          className={`tab ${tab === "student" ? "active" : ""}`}
          onClick={() => setTab("student")}
        >
          Student Attendance
        </button>
        <button
          className={`tab ${tab === "teacher" ? "active" : ""}`}
          onClick={() => setTab("teacher")}
        >
          Teacher Attendance
        </button>
      </div>

      {tab === "student" && (
        <div className="grid-2">
          {/* Form */}
          <div className="card" style={{ height: "fit-content" }}>
            <div className="card-header">Mark Student</div>

            <div className="form-group">
              <label className="form-label">Class</label>
              <select
                className="form-select"
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setMarkForm({
                    ...markForm,
                    classId: e.target.value,
                    studentId: "",
                  });
                  loadClassAtt(e.target.value);
                }}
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
              <label className="form-label">Student</label>
              <select
                className="form-select"
                value={markForm.studentId}
                onChange={(e) =>
                  setMarkForm({ ...markForm, studentId: e.target.value })
                }
                disabled={!selectedClass}
              >
                <option value="">— Select Student —</option>
                {classStudents.map((item) => {
                  const s = item.student || item;
                  const fullName =
                    s.user?.fullName || s.fullName || `Student ID: #${s.id}`;
                  return (
                    <option key={item.id || s.id} value={s.id}>
                      {fullName}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={markForm.date}
                onChange={(e) =>
                  setMarkForm({ ...markForm, date: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={markForm.status}
                onChange={(e) =>
                  setMarkForm({ ...markForm, status: e.target.value })
                }
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleMarkStudent}
              disabled={saving || !selectedClass}
              style={{ width: "100%" }}
            >
              {saving ? "Saving..." : "Save Record"}
            </button>
          </div>

          {/* List */}
          <div className="card" style={{ padding: 0 }}>
            <div
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span
                className="card-header"
                style={{ margin: 0, padding: 0, border: 0 }}
              >
                Attendance Sheets
              </span>
            </div>

            {loading ? (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <span className="spinner" />
              </div>
            ) : !selectedClass ? (
              <div className="empty-state">
                <div className="empty-state-text">
                  Select a class to view history
                </div>
              </div>
            ) : attendance.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-text">
                  No attendance logs for this class
                </div>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.id}>
                        <td>{getStudentName(a)}</td>
                        <td
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "0.85rem",
                          }}
                        >
                          {formatDate(a.date)}
                        </td>
                        <td>
                          <span
                            className={`badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}`}
                            style={{ cursor: "pointer" }}
                            onClick={() => handleUpdateStatus(a.id, a.status)}
                            title="Click to toggle status"
                          >
                            {a.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{
                              color: "var(--crimson)",
                              padding: "0.2rem 0.5rem",
                            }}
                            onClick={() => handleDelete(a.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "teacher" && (
        <div className="grid-2">
          {/* Form Macallinka - Hadda waa SELECT OPTIONS sax ah */}
          <div className="card" style={{ height: "fit-content" }}>
            <div className="card-header">Mark Teacher Attendance</div>

            <div className="form-group">
              <label className="form-label">Teacher</label>
              <select
                className="form-select"
                value={teacherForm.teacherId}
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, teacherId: e.target.value })
                }
              >
                <option value="">— Select Teacher —</option>
                {teachersList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.user?.fullName || t.fullName || `Teacher #${t.id}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={teacherForm.date}
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, date: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={teacherForm.status}
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, status: e.target.value })
                }
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%" }}
              onClick={handleMarkTeacher}
              disabled={saving}
            >
              {saving ? "Marking..." : "Mark Attendance"}
            </button>
          </div>

          {/* Shaxda Macallimiinta */}
          <div className="card" style={{ padding: 0 }}>
            <div
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span
                className="card-header"
                style={{ margin: 0, padding: 0, border: 0 }}
              >
                Teacher Attendance Logs
              </span>
            </div>
            {teacherAttendance.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-text">
                  No teacher attendance logs
                </div>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Teacher</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teacherAttendance.map((a) => (
                      <tr key={a.id}>
                        <td>{getTeacherName(a)}</td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {formatDate(a.date)}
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}
