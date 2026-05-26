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

export default function Attendance() {
  const [tab, setTab] = useState("student");
  const [classes, setClasses] = useState([]);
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
    getAllClasses()
      .then((r) => setClasses(parseList(r)))
      .catch(() => {});
    loadTeacherAtt();
  }, []);

  const loadClassAtt = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const res = await getClassStudentsAttendance(classId);
      // returns { attendance:[...] } or { data:[...] }
      const list = res?.attendance ?? parseList(res);
      setAttendance(Array.isArray(list) ? list : []);
    } catch (e) {
      addToast(e.message, "error");
    }
    setLoading(false);
  };

  const loadTeacherAtt = async () => {
    try {
      const res = await getAllTeachersAttendance();
      const list = res?.attendance ?? parseList(res);
      setTeacherAttendance(Array.isArray(list) ? list : []);
    } catch (e) {}
  };

  const handleMarkStudent = async () => {
    if (!markForm.studentId || !markForm.classId)
      return addToast("Fill all fields", "error");
    setSaving(true);
    try {
      await markAttendanceStudent({
        studentId: parseInt(markForm.studentId),
        classId: parseInt(markForm.classId),
        date: new Date(markForm.date).toISOString(),
        status: markForm.status,
      });
      addToast("Attendance marked");
      loadClassAtt(selectedClass || markForm.classId);
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleMarkTeacher = async () => {
    if (!teacherForm.teacherId) return addToast("Enter Teacher ID", "error");
    setSaving(true);
    try {
      await markAttendanceTeacher({
        teacherId: parseInt(teacherForm.teacherId),
        date: new Date(teacherForm.date).toISOString(),
        status: teacherForm.status,
      });
      addToast("Teacher attendance marked");
      loadTeacherAtt();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleDeleteStudent = async (id) => {
    if (!confirm("Delete this attendance record?")) return;
    try {
      await deleteAttendance(id);
      addToast("Deleted");
      loadClassAtt(selectedClass);
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  const presentCount = attendance.filter((a) => a.status === "PRESENT").length;
  const absentCount = attendance.length - presentCount;
  const rate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
      </div>

      <div className="tabs">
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

      {/* ── Student Tab ── */}
      {tab === "student" && (
        <div>
          <div className="grid-2" style={{ marginBottom: "1.5rem" }}>
            <div className="card">
              <div className="card-header">Mark Attendance</div>
              <div className="form-group">
                <label className="form-label">Class</label>
                <select
                  className="form-select"
                  value={markForm.classId}
                  onChange={(e) => {
                    setMarkForm({ ...markForm, classId: e.target.value });
                    setSelectedClass(e.target.value);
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
                <label className="form-label">Student ID</label>
                <input
                  className="form-input"
                  type="number"
                  placeholder="Enter student ID"
                  value={markForm.studentId}
                  onChange={(e) =>
                    setMarkForm({ ...markForm, studentId: e.target.value })
                  }
                />
              </div>
              <div className="grid-2">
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
              </div>
              <button
                className="btn btn-primary"
                onClick={handleMarkStudent}
                disabled={saving}
              >
                {saving ? "Marking..." : "Mark Attendance"}
              </button>
            </div>

            <div className="card">
              <div className="card-header">Class Summary</div>
              {attendance.length === 0 ? (
                <div
                  style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}
                >
                  Select a class to view attendance records.
                </div>
              ) : (
                <div>
                  <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                    <div
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "2.5rem",
                        fontWeight: 700,
                        color:
                          rate >= 75
                            ? "var(--teal)"
                            : rate >= 50
                              ? "#f59e0b"
                              : "var(--crimson)",
                      }}
                    >
                      {rate}%
                    </div>
                    <div
                      style={{
                        fontFamily: "'Cinzel',serif",
                        fontSize: "0.65rem",
                        color: "var(--text-muted)",
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                      }}
                    >
                      Attendance Rate
                    </div>
                  </div>
                  <div
                    style={{
                      height: 8,
                      background: "var(--bg-surface)",
                      borderRadius: 4,
                      overflow: "hidden",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${rate}%`,
                        background:
                          rate >= 75
                            ? "var(--teal)"
                            : rate >= 50
                              ? "#f59e0b"
                              : "var(--crimson)",
                        borderRadius: 4,
                        transition: "width 0.4s",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-around",
                      fontSize: "0.85rem",
                    }}
                  >
                    <span className="badge badge-success">
                      Present: {presentCount}
                    </span>
                    <span className="badge badge-danger">
                      Absent: {absentCount}
                    </span>
                    <span className="badge badge-neutral">
                      Total: {attendance.length}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {attendance.length > 0 && (
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Date</th>
                      <th>Day</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.id}>
                        <td>
                          {a.student?.user?.fullName ||
                            `Student #${a.studentId}`}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {new Date(a.date).toLocaleDateString()}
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
                            className={`badge ${a.status === "PRESENT" ? "badge-success" : "badge-danger"}`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteStudent(a.id)}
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
          )}
        </div>
      )}

      {/* ── Teacher Tab ── */}
      {tab === "teacher" && (
        <div>
          <div
            className="card"
            style={{ maxWidth: 480, marginBottom: "1.5rem" }}
          >
            <div className="card-header">Mark Teacher Attendance</div>
            <div className="form-group">
              <label className="form-label">Teacher ID</label>
              <input
                className="form-input"
                type="number"
                placeholder="Enter teacher ID"
                value={teacherForm.teacherId}
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, teacherId: e.target.value })
                }
              />
            </div>
            <div className="grid-2">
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
            </div>
            <button
              className="btn btn-primary"
              onClick={handleMarkTeacher}
              disabled={saving}
            >
              {saving ? "Marking..." : "Mark Attendance"}
            </button>
          </div>

          {teacherAttendance.length > 0 && (
            <div className="card" style={{ padding: 0 }}>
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
                        <td>
                          {a.teacher?.user?.fullName ||
                            `Teacher #${a.teacherId}`}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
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
    </div>
  );
}
