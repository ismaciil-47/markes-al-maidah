import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import {
  activeStudent,
  assignToClass,
  assignToHalaqa,
  createStudent,
  deActiveStudent,
  deleteStudent,
  getAllStudents,
  getStudentAttendance,
  getStudentById,
  getStudentParents,
  getStudentPayment,
  linkToParent,
  removeLeaderHalaqa,
  resulStudent,
  setHalaqaLeader,
  studentProgressSubcis,
  unLinkToParent,
  updateStudent,
} from "../controllers/student.controller.js";
import {
  getMyProfile,
  getMyAttendance,
  getMyResults,
  getMySubcisProgress,
  getMyMemorization,
  getMySchedule,
} from "../controllers/student.self.controller.js";
import {
  getParentChildren,
  getParentChildDetail,
  getParentChildAttendance,
  getParentChildResults,
  getParentChildPayments,
  getParentChildSubcis,
  getParentChildMemorization,
} from "../controllers/parent.portal.controller.js";
import { Role } from "../generated/prisma/index.js";

const route = Router();

const a = authorized([Role.ADMIN]);
const at = authorized([Role.ADMIN, Role.TEACHER]);

// ─── ADMIN only ─────────────────────────────────────────────────────────────
route.post("/create", authenticationMiddleware, a, createStudent);
route.patch("/update/:id", authenticationMiddleware, a, updateStudent);
route.patch("/active/:id", authenticationMiddleware, a, activeStudent);
route.patch("/deActive/:id", authenticationMiddleware, a, deActiveStudent);
route.delete("/delete/:id", authenticationMiddleware, a, deleteStudent);

// ─── ADMIN + TEACHER ─────────────────────────────────────────────────────────
route.get("/getAll", authenticationMiddleware, at, getAllStudents);
route.get("/getStudent/:id", authenticationMiddleware, at, getStudentById);
route.patch("/assignClass/:id", authenticationMiddleware, at, assignToClass);
route.patch("/assignHalaqa/:id", authenticationMiddleware, at, assignToHalaqa);
route.post("/linkParent/:id", authenticationMiddleware, at, linkToParent);
route.delete("/unLinkParent/:id", authenticationMiddleware, at, unLinkToParent);
route.get(
  "/getStudentParent/:id",
  authenticationMiddleware,
  at,
  getStudentParents,
);
route.get(
  "/getStudentPayment/:id",
  authenticationMiddleware,
  at,
  getStudentPayment,
);
route.patch("/leaderHalaqa/:id", authenticationMiddleware, at, setHalaqaLeader);
route.patch(
  "/removeLeaderHalaqa/:id",
  authenticationMiddleware,
  at,
  removeLeaderHalaqa,
);
route.get(
  "/subciProgress/:id",
  authenticationMiddleware,
  at,
  studentProgressSubcis,
);
route.get("/studentResult/:id", authenticationMiddleware, at, resulStudent);
route.get(
  "/studentAttandance/:id",
  authenticationMiddleware,
  at,
  getStudentAttendance,
);

// ─── STUDENT SELF (own data only) ─────────────────────────────────────────────
route.get(
  "/me/profile",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMyProfile,
);
route.get(
  "/me/attendance",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMyAttendance,
);
route.get(
  "/me/results",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMyResults,
);
route.get(
  "/me/subcis",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMySubcisProgress,
);
route.get(
  "/me/memorization",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMyMemorization,
);
route.get(
  "/me/schedule",
  authenticationMiddleware,
  authorized([Role.STUDENT]),
  getMySchedule,
);

// ─── PARENT PORTAL (own children only) ────────────────────────────────────────
route.get(
  "/parent/children",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildren,
);
route.get(
  "/parent/child/:id",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildDetail,
);
route.get(
  "/parent/child/:id/attendance",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildAttendance,
);
route.get(
  "/parent/child/:id/results",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildResults,
);
route.get(
  "/parent/child/:id/payments",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildPayments,
);
route.get(
  "/parent/child/:id/subcis",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildSubcis,
);
route.get(
  "/parent/child/:id/memorization",
  authenticationMiddleware,
  authorized([Role.PARENT]),
  getParentChildMemorization,
);

export default route;
