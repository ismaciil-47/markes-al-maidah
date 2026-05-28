import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import {
  createSubcisValidator,
  updateSubcisValidator,
} from "../schemas/subcis.schema.js";
import { validateMiddleware } from "../middlewares/validate.middleware.js";
import {
  createSubcis,
  deleteSubcis,
  getAllSubcisCompleted,
  getAllSubcisPending,
  SubcisHistory,
  updateSubcis,
} from "../controllers/subcis.controller.js";
import { Role } from "../generated/prisma/index.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  createSubcis,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),

  updateSubcis,
);

route.get(
  "/getAllPendding",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.STUDENT, Role.TEACHER]),
  getAllSubcisPending,
);

route.get(
  "/getAllCompleted",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.STUDENT, Role.TEACHER]),
  getAllSubcisCompleted,
);

route.get(
  "/subcisHistory",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  SubcisHistory,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  deleteSubcis,
);

export default route;
