import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import {
  activeTeacher,
  createTeacher,
  deActiveTeacher,
  deleteTeacher,
  getAllTeachers,
  getScheduleTeacher,
  getStudentTeacher,
  getTeacherById,
  getTeacherClasses,
  getTeacherHalaqa,
  teacherAttendanceHistory,
  teacherHistorySalary,
  updateTeacher,
} from "../controllers/teacher.controller.js";
import {
  getTeacherDashboard,
  getTeacherOwnClasses,
  getTeacherOwnHalaqas,
  getTeacherOwnStudents,
  getTeacherOwnSchedule,
  getTeacherOwnSalary,
  getTeacherOwnAttendance,
  getTeacherClassDetail,
  getTeacherClassStudents,
  getTeacherClassAttendance,
  getTeacherClassExams,
  getTeacherClassResults,
} from "../controllers/teacher.portal.controller.js";

const route = Router();
const a  = authorized([Role.ADMIN]);
const at = authorized([Role.ADMIN, Role.TEACHER]);

// ─── ADMIN only ──────────────────────────────────────────────────────────────
route.post("/create",         authenticationMiddleware, a,  createTeacher);
route.patch("/update",        authenticationMiddleware, a,  updateTeacher);
route.delete("/delete",       authenticationMiddleware, a,  deleteTeacher);
route.get("/getAll",          authenticationMiddleware, a,  getAllTeachers);
route.patch("/deActive/:id",  authenticationMiddleware, a,  deActiveTeacher);
route.patch("/active/:id",    authenticationMiddleware, a,  activeTeacher);

// ─── ADMIN + TEACHER ─────────────────────────────────────────────────────────
route.get("/getTeacher/:id",         authenticationMiddleware, at, getTeacherById);
route.get("/getClass/:id",           authenticationMiddleware, at, getTeacherClasses);
route.get("/getHalaqa/:id",          authenticationMiddleware, at, getTeacherHalaqa);
route.get("/schedul/:id",            authenticationMiddleware, at, getScheduleTeacher);
route.get("/teacherStudent/:id",     authenticationMiddleware, at, getStudentTeacher);
route.get("/teacherSalary/:id",      authenticationMiddleware, at, teacherHistorySalary);
route.get("/teacherAttendance/:id",  authenticationMiddleware, at, teacherAttendanceHistory);

// ─── TEACHER PORTAL (own data) ────────────────────────────────────────────────
route.get("/me/dashboard",             authenticationMiddleware, authorized([Role.TEACHER]), getTeacherDashboard);
route.get("/me/classes",               authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnClasses);
route.get("/me/halaqas",               authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnHalaqas);
route.get("/me/students",              authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnStudents);
route.get("/me/schedule",              authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnSchedule);
route.get("/me/salary",                authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnSalary);
route.get("/me/attendance",            authenticationMiddleware, authorized([Role.TEACHER]), getTeacherOwnAttendance);
route.get("/me/class/:classId",        authenticationMiddleware, authorized([Role.TEACHER]), getTeacherClassDetail);
route.get("/me/class/:classId/students",   authenticationMiddleware, authorized([Role.TEACHER]), getTeacherClassStudents);
route.get("/me/class/:classId/attendance", authenticationMiddleware, authorized([Role.TEACHER]), getTeacherClassAttendance);
route.get("/me/class/:classId/exams",      authenticationMiddleware, authorized([Role.TEACHER]), getTeacherClassExams);
route.get("/me/class/:classId/results",    authenticationMiddleware, authorized([Role.TEACHER]), getTeacherClassResults);

export default route;
