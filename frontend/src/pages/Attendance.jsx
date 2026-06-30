import { useState, useEffect } from "react";
import {
  getClassStudentsAttendance,
  markAttendanceStudent,
  updateAttendanceStudent,
  deleteAttendance,
  getAllTeachersAttendance,
  markAttendanceTeacher,
  getAllClasses,
  getAllTeachers, // Laga soo qaatay api.js
  getAllStudents, // Laga soo qaatay api.js
} from "../api";
import { parseList } from "../api/helpers";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

export default function Attendance() {
  const [tab, setTab] = useState("student");
  const [classes, setClasses] = useState([]);
  const [allStudents, setAllStudents] = useState([]); // Dhamaan ardayda ku dhex jirta table-ka Students
  const [teachersList, setTeachersList] = useState([]); // Dhamaan macallimiinta ku dhex jirta table-ka Teachers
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
  const confirm = useConfirm();

  useEffect(() => {
    // 1. Soo aqri fasallada guud
    getAllClasses()
      .then((r) => setClasses(parseList(r)))
      .catch(() => {});

    // 2. Soo aqri dhamaan ardayda nidaamka ku jirta si loogu dhasho Select-ka
    getAllStudents()
      .then((res) => {
        const rawList = res?.data || res?.pagination?.data || res || [];
        setAllStudents(parseList(rawList));
      })
      .catch((e) => console.error("Error loading students:", e));

    // 3. Soo aqri dhamaan macallimiinta nidaamka ku jirta si loogu dhasho Select-ka
    getAllTeachers()
      .then((res) => {
        const rawList = res?.data || res?.pagination?.data || res || [];
        setTeachersList(parseList(rawList));
      })
      .catch((e) => console.error("Error loading teachers:", e));

    // 4. Soo aqri xaadirista macallimiinta (Logs)
    loadTeacherAtt();
  }, []);

  const loadClassAtt = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const res = await getClassStudentsAttendance(classId);
      const students = parseList(res);
      const records = students.flatMap((student) => {
        const entries = student.attendance || [];
        if (entries.length === 0) return [];
        return entries.map((att) => ({
          id: att.id,
          status: att.status,
          date: att.date,
          studentId: student.id,
          student,
        }));
      });
      setAttendance(records);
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
    const ok = await confirm("Delete this attendance record?", {
      title: "Delete Record",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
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

  // Sifaynta ardayda dropdown-ka geli doonta:
  // Haddii fasalka la doortay uu backend-ka ka keeno arday u gooni ah, kuwaas ayaan mudnaanta siinaynaa.
  // Haddii kale, waxaan isticmaalaynaa dhamaan ardayda (allStudents) si uusan foomku eber ugu muuqan.
  const currentClassObj = classes.find(
    (c) => String(c.id) === String(selectedClass),
  );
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

  // FUNCTION-KA SAXAY MAGACYADA SHAXDA ARDAYDA:
  // Haddii uu backend-ku soo celiyo xogta ardayga, wuu aqrinayaa.
  // Haddii kale, wuxuu ID-ga ardayga ka raadinayaa array-ga `allStudents` si uu magaciisa rasmiga ah u soo saaro.
  const getStudentName = (attendanceItem) => {
    // 1. Isku day inaad magaca ka hesho object-ka 'student' ee ku jira attendance-ka
    if (attendanceItem.student?.user?.fullName)
      return attendanceItem.student.user.fullName;
    if (attendanceItem.student?.fullName)
      return attendanceItem.student.fullName;

    // 2. Haddii aysan jirin, isticmaal 'studentId' si aad uga raadiso 'allStudents' (liiska guud)
    const found = allStudents.find(
      (s) => String(s.id) === String(attendanceItem.studentId),
    );

    // 3. Haddii la helo magaca, soo saar, haddii kale muuji ID-ga
    if (found) {
      return found.user?.fullName || found.fullName || `Student #${found.id}`;
    }

    return `Student ID: #${attendanceItem.studentId}`;
  };

  // Function-ka saxay magacyada shaxda Macallimiinta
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
          {/* Form-ka Ardayda */}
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
                    <option key={s.id} value={s.id}>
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

          {/* Shaxda Xaadirista Ardayda (List) */}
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
          {/* Form-ka Macallimiinta */}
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

          {/* Shaxda Xaadirista Macallimiinta */}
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
