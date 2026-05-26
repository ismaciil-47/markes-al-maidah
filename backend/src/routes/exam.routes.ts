import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import {
  createExam,
  deleteExam,
  getAllExams,
  updateExam,
} from "../controllers/exam.controller.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  createExam,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updateExam,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  deleteExam,
);

route.get(
  "/getAll",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  getAllExams,
);

export default route;
