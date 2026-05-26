import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import { Role } from "../generated/prisma/enums.js";
import {
  createSchedule,
  deleteSchedule,
  getAllSchedule,
  updateSchedule,
} from "../controllers/schedule.controller.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  createSchedule,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updateSchedule,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  deleteSchedule,
);

route.get(
  "/getAll",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.TEACHER]),
  getAllSchedule,
);

export default route;
