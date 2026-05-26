import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import {
  deleteAttendance,
  deleteAttendanceTeacher,
  getAllTeachersAttendance,
  getClassStudentsAttendance,
  markAttendanceStudent,
  markAttendanceTeacher,
  updateAttedanceStudent,
  updateAttedanceTeacher,
} from "../controllers/attendance.controller.js";

const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  markAttendanceStudent,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  updateAttedanceStudent,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  deleteAttendance,
);

route.get(
  "/getAttendance/:classId",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  getClassStudentsAttendance,
);

route.post(
  "/teacherAttendance",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  markAttendanceTeacher,
);

route.patch(
  "/teacherAttendanceUpdate/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updateAttedanceTeacher,
);

route.delete(
  "/teacherAttendanceDelete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  deleteAttendanceTeacher,
);

route.get(
  "/getAttendanceTeachers",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getAllTeachersAttendance,
);

export default route;
