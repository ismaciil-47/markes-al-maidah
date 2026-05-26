const BASE_URL = "http://localhost:8081/api";
const getToken = () => localStorage.getItem("token");

const request = async (method, path, body = null, isFormData = false) => {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (!isFormData) headers["Content-Type"] = "application/json";
  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ─── Auth / Users ─────────────────────────────────────────────────
// POST   /api/users/create          → registerUser  (fullName,email,phone,password,confirm,role,image?)
// POST   /api/users/login           → loginUser     (email, password)
// GET    /api/users/whoami          → whoami
// GET    /api/users/getAll          → getAllusers   → { users:[...], usersCount, activrCount, suspendCount }
// GET    /api/users/getSignle/:id   → getSingleUser → { data: user }
// PATCH  /api/users/adminUpdate     → updateUserByAdmin  body: { id, fullName, phone, role }
// PATCH  /api/users/selfUpdate      → updateUserByself   body: { fullName, phone }
// PATCH  /api/users/changePass      → updateSome         body: { oldPassword, newPassword, confirm }
// PATCH  /api/users/changeName      → updateName         body: { fullName }
// PATCH  /api/users/changeRole      → changeRole         body: { userId, role }
// DELETE /api/users/delete/:id      → deleteUserByAdmin
// PUT    /api/users/deleteTemp/:id  → userDeleteTemporery (soft delete)
// GET    /api/users/recyclebin      → getUserRecyclePin
// PATCH  /api/users/restore/:id     → restorUser
// POST   /api/users/forgetPassword  → forgetPassword    body: { email }
// PATCH  /api/users/verifyReset     → verifyResetCode   body: { email, code }
// PATCH  /api/users/resetPassword   → resetPassword     body: { newPassword, confirmPassword }
// GET    /api/users/refresh         → refreshToken
export const login             = (b)  => request("POST",  "/users/login",          b);
export const register          = (b)  => request("POST",  "/users/create",         b);
export const whoami            = ()   => request("GET",   "/users/whoami");
export const getAllUsers        = ()   => request("GET",   "/users/getAll");
export const getSingleUser     = (id) => request("GET",   `/users/getSignle/${id}`);
export const updateUserByAdmin = (b)  => request("PATCH", "/users/adminUpdate",    b);  // body: { id, fullName, phone, role }
export const updateUserBySelf  = (b)  => request("PATCH", "/users/selfUpdate",     b);  // body: { fullName, phone }
export const changePassword    = (b)  => request("PATCH", "/users/changePass",     b);  // body: { oldPassword, newPassword, confirm }
export const changeName        = (b)  => request("PATCH", "/users/changeName",     b);  // body: { fullName }
export const changeRole        = (b)  => request("PATCH", "/users/changeRole",     b);  // body: { userId, role }
export const deleteUserByAdmin = (id) => request("DELETE",`/users/delete/${id}`);
export const softDeleteUser    = (id) => request("PUT",   `/users/deleteTemp/${id}`);
export const getUserRecycleBin = ()   => request("GET",   "/users/recyclebin");
export const restoreUser       = (id) => request("PATCH", `/users/restore/${id}`);
export const forgetPassword    = (b)  => request("POST",  "/users/forgetPassword", b);  // body: { email }
export const verifyResetCode   = (b)  => request("PATCH", "/users/verifyReset",    b);  // body: { email, code }
export const resetPassword     = (b)  => request("PATCH", "/users/resetPassword",  b);  // body: { newPassword, confirmPassword }
export const refreshToken      = ()   => request("GET",   "/users/refresh");

// ─── Teachers ────────────────────────────────────────────────────
// POST   /api/teachers/create          body: { userId, salary }   (user must exist with TEACHER role)
// PATCH  /api/teachers/update          body: { id, salary }       NOTE: NO :id param - id is in body
// DELETE /api/teachers/delete          body: { teacherId }        NOTE: NO :id param - id is in body
// GET    /api/teachers/getAll          → { pagination: { data:[...], total, ... } }
// GET    /api/teachers/getTeacher/:id
// PATCH  /api/teachers/deActive/:id
// PATCH  /api/teachers/active/:id
export const createTeacher             = (b)  => request("POST",  "/teachers/create",           b);
export const getAllTeachers            = ()   => request("GET",   "/teachers/getAll");
export const getTeacherById           = (id) => request("GET",   `/teachers/getTeacher/${id}`);
export const updateTeacher            = (b)  => request("PATCH", "/teachers/update",            b);  // body: { id, salary }
export const deleteTeacher            = (b)  => request("DELETE","/teachers/delete",            b);  // body: { teacherId } or { id }
export const activeTeacher            = (id) => request("PATCH", `/teachers/active/${id}`);
export const deActiveTeacher          = (id) => request("PATCH", `/teachers/deActive/${id}`);
export const getTeacherClasses        = (id) => request("GET",   `/teachers/getClass/${id}`);
export const getTeacherHalaqa         = (id) => request("GET",   `/teachers/getHalaqa/${id}`);
export const getTeacherSchedule       = (id) => request("GET",   `/teachers/schedul/${id}`);
export const getTeacherSalaryHistory  = (id) => request("GET",   `/teachers/teacherSalary/${id}`);
export const getTeacherAttendanceHistory = (id) => request("GET",`/teachers/teacherAttendance/${id}`);
export const getStudentsOfTeacher     = (id) => request("GET",   `/teachers/teacherStudent/${id}`);

// ─── Students ────────────────────────────────────────────────────
// POST   /api/students/create         body: { userId, gender, classId?, halaqaId?, parentId[]? }
// PATCH  /api/students/update/:id     body: { fullName?, email?, gender?, phone?, image? }
// PATCH  /api/students/active/:id     → sets active=false (CONFUSING but correct per controller)
// PATCH  /api/students/deActive/:id   → sets active=true
export const createStudent          = (b)      => request("POST",  "/students/create",                   b);
export const getAllStudents         = ()        => request("GET",   "/students/getAll");
export const getStudentById        = (id)      => request("GET",   `/students/getStudent/${id}`);
export const updateStudent         = (id, b)   => request("PATCH", `/students/update/${id}`,             b);
export const deleteStudent         = (id)      => request("DELETE",`/students/delete/${id}`);
export const activeStudent         = (id)      => request("PATCH", `/students/active/${id}`);    // sets active=false
export const deActiveStudent       = (id)      => request("PATCH", `/students/deActive/${id}`);  // sets active=true
export const assignToClass         = (id, b)   => request("PATCH", `/students/assignClass/${id}`,        b);
export const assignToHalaqa        = (id, b)   => request("PATCH", `/students/assignHalaqa/${id}`,       b);
export const linkParent            = (id, b)   => request("POST",  `/students/linkParent/${id}`,         b);
export const unLinkParent          = (id, b)   => request("DELETE",`/students/unLinkParent/${id}`,       b);
export const getStudentParents     = (id)      => request("GET",   `/students/getStudentParent/${id}`);
export const getStudentPayments    = (id)      => request("GET",   `/students/getStudentPayment/${id}`);
export const getStudentSubcisProgress = (id)   => request("GET",   `/students/subciProgress/${id}`);
export const getStudentResults     = (id)      => request("GET",   `/students/studentResult/${id}`);
export const getStudentAttendance  = (id)      => request("GET",   `/students/studentAttandance/${id}`);
export const setStudentHalaqaLeader= (id, b)   => request("PATCH", `/students/leaderHalaqa/${id}`,      b);
export const removeStudentHalaqaLeader = (id)  => request("PATCH", `/students/removeLeaderHalaqa/${id}`);

// ─── Classes ─────────────────────────────────────────────────────
export const createClass              = (b)      => request("POST",  "/classes/create",                   b);
export const getAllClasses             = ()       => request("GET",   "/classes/getAll");
export const getClassById             = (id)     => request("GET",   `/classes/getClass/${id}`);
export const updateClass              = (id, b)  => request("PATCH", `/classes/update/${id}`,             b);
export const deleteClass              = (id)     => request("DELETE",`/classes/delete/${id}`);
export const changeTeacherClass       = (id, b)  => request("PATCH", `/classes/changeTeacher/${id}`,      b);
export const getClassStudents         = (id)     => request("GET",   `/classes/getClassStudents/${id}`);
export const getClassHalaqas          = (id)     => request("GET",   `/classes/getClassHalaqa/${id}`);
export const getClassSchedule         = (id)     => request("GET",   `/classes/getClassSchedule/${id}`);
export const getClassExams            = (id)     => request("GET",   `/classes/getClassExam/${id}`);
export const getClassAttendanceReport = (id)     => request("GET",   `/classes/getClassAttendance/${id}`);
export const getClassResultsSummary   = (id)     => request("GET",   `/classes/getClassResults/${id}`);

// ─── Halaqas ─────────────────────────────────────────────────────
export const createHalaqa         = (b)     => request("POST",  "/halaqas/create",                     b);
export const getAllHalaqas         = ()      => request("GET",   "/halaqas/getAll");
export const updateHalaqa         = (id, b) => request("PATCH", `/halaqas/update/${id}`,               b);
export const deleteHalaqa         = (id)    => request("DELETE",`/halaqas/delete/${id}`);
export const getAllStudentsHalaqa  = (id)    => request("GET",   `/halaqas/getAllstudentHalaqa/${id}`);
export const setHalaqaLeader      = (id, b) => request("PATCH", `/halaqas/setLeader/${id}`,            b);
export const removeHalaqaLeader   = (id)    => request("DELETE",`/halaqas/deleteLeader/${id}`);
export const changeHalaqaTeacher  = (id, b) => request("PATCH", `/halaqas/changeTeacher/${id}`,        b);
export const getHalaqaSubcisProgress = (id) => request("GET",   `/halaqas/getHalaqaProgress/${id}`);
export const addHalaqaStudents    = (id, b) => request("PATCH", `/halaqas/addHalaqaStudent/${id}`,     b);
export const removeHalaqaStudents = (id, b) => request("PATCH", `/halaqas/removeHalaqaStudent/${id}`,  b);

// ─── Attendance ──────────────────────────────────────────────────
export const markAttendanceStudent     = (b)     => request("POST",  "/attendances/create",                        b);
export const updateAttendanceStudent   = (id, b) => request("PATCH", `/attendances/update/${id}`,                  b);
export const deleteAttendance          = (id)    => request("DELETE",`/attendances/delete/${id}`);
export const getClassStudentsAttendance= (id)    => request("GET",   `/attendances/getAttendance/${id}`);
export const markAttendanceTeacher     = (b)     => request("POST",  "/attendances/teacherAttendance",             b);
export const updateAttendanceTeacher   = (id, b) => request("PATCH", `/attendances/teacherAttendanceUpdate/${id}`, b);
export const deleteAttendanceTeacher   = (id)    => request("DELETE",`/attendances/teacherAttendanceDelete/${id}`);
export const getAllTeachersAttendance   = ()      => request("GET",   "/attendances/getAttendanceTeachers");

// ─── Exams ───────────────────────────────────────────────────────
export const createExam  = (b)     => request("POST",  "/exams/create",       b);
export const getAllExams  = ()      => request("GET",   "/exams/getAll");
export const updateExam  = (id, b) => request("PATCH", `/exams/update/${id}`, b);
export const deleteExam  = (id)    => request("DELETE",`/exams/delete/${id}`);

// ─── Results ─────────────────────────────────────────────────────
export const createResult   = (b)     => request("POST",  "/results/create",              b);
export const getAllResults   = ()      => request("GET",   "/results/getAll");
export const updateResult   = (id, b) => request("PATCH", `/results/update/${id}`,        b);
export const deleteResult   = (id)    => request("DELETE",`/results/delete/${id}`);
export const getExamResults = (id)    => request("GET",   `/results/getExamResults/${id}`);

// ─── Payments ────────────────────────────────────────────────────
export const createPayment           = (b)     => request("POST",  "/payments/create",           b);
export const getAllPayments           = ()      => request("GET",   "/payments/getAllPayment");
export const updatePaymentStatus     = (id, b) => request("PATCH", `/payments/update/${id}`,     b);
export const deletePayment           = (id)    => request("DELETE",`/payments/delete/${id}`);
export const createPaymentStudentItem= (b)     => request("POST",  "/payments/paidStudent",      b);
export const getPaymentsReport       = ()      => request("GET",   "/payments/paymentReport");
export const getPaidClass            = ()      => request("GET",   "/payments/getPaidClass");
export const getUnpaidClass          = ()      => request("GET",   "/payments/getUnpaidClass");

// ─── Parents ─────────────────────────────────────────────────────
export const createParent          = (b)     => request("POST",  "/parents/create",                  b);
export const getAllParents          = ()      => request("GET",   "/parents/getAll");
export const getParentById         = (id)    => request("GET",   `/parents/getParentById/${id}`);
export const updateParent          = (id, b) => request("PATCH", `/parents/update/${id}`,            b);
export const deleteParent          = (id)    => request("DELETE",`/parents/delete/${id}`);
export const getStudentParent      = (id)    => request("GET",   `/parents/getParenstStudents/${id}`);
export const getParentPaymentHistory=(id)    => request("GET",   `/parents/getPaymentHistory/${id}`);

// ─── Schedule ────────────────────────────────────────────────────
export const createSchedule = (b)     => request("POST",  "/schedule/create",       b);
export const getAllSchedules = ()      => request("GET",   "/schedule/getAll");
export const updateSchedule = (id, b) => request("PATCH", `/schedule/update/${id}`, b);
export const deleteSchedule = (id)    => request("DELETE",`/schedule/delete/${id}`);

// ─── Teacher Salary ──────────────────────────────────────────────
// POST  /api/salaries/create     body: { teacherId, month, totalSalary, paidAmount }
// PATCH /api/salaries/update/:id body: { paidAmount }  (cumulative - adds to existing)
export const createSalary = (b)     => request("POST",  "/salaries/create",       b);
export const updateSalary = (id, b) => request("PATCH", `/salaries/update/${id}`, b);

// ─── Subcis ──────────────────────────────────────────────────────
export const createSubcis        = (b)     => request("POST",  "/subcis/create",          b);
export const updateSubcis        = (id, b) => request("PATCH", `/subcis/update/${id}`,    b);
export const deleteSubcis        = (id)    => request("DELETE",`/subcis/delete/${id}`);
export const getAllSubcisPending  = ()      => request("GET",   "/subcis/getAllPendding");
export const getAllSubcisCompleted= ()      => request("GET",   "/subcis/getAllCompleted");
export const getSubcisHistory    = ()      => request("GET",   "/subcis/subcisHistory");

// ─── Memorization ────────────────────────────────────────────────
export const createMemorizationTarget      = (b)     => request("POST",  "/memorization-targets/create",                     b);
export const getAllMemorizationTargets      = ()      => request("GET",   "/memorization-targets/getAll");
export const updateMemorizationTarget      = (id, b) => request("PATCH", `/memorization-targets/update/${id}`,               b);
export const deleteMemorizationTarget      = (id)    => request("DELETE",`/memorization-targets/delete/${id}`);
export const getStudentMemorizationTargets = (sid)   => request("GET",   `/memorization-targets/getStudetMemorization/${sid}`);
export const getClassMemorizationStats     = (cid)   => request("GET",   `/memorization-targets/getClassMemorization/${cid}`);

// ─── Notifications ───────────────────────────────────────────────
export const sendNotification = (b) => request("POST","/notifications/send",    b);
export const getNotifications = ()  => request("GET", "/notifications/recieve");
