import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import {
  createResult,
  deleteResult,
  getAllResults,
  getExamResults,
  updateResult,
} from "../controllers/result.controller.js";
import { Role } from "../generated/prisma/index.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  createResult,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  updateResult,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  deleteResult,
);

route.get(
  "/getAll",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  getAllResults,
);

route.get(
  "/getExamResults/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  getExamResults,
);

export default route;
