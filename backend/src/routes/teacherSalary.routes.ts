import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import {
  createSalary,
  updateSalary,
} from "../controllers/teacherSalary.controller.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  createSalary,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updateSalary,
);

export default route;
