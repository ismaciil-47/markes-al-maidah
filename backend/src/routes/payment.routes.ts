import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import {
  createPayment,
  createPaymentStudentItem,
  deletePayment,
  getAllPayments,
  getPaymentsReport,
  getStudentPaidClass,
  getStudentUnpaidClass,
  updatePaymentStatus,
} from "../controllers/payment.controller.js";
import { Role } from "../generated/prisma/index.js";
const route = Router();

route.post(
  "/create",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  createPayment,
);

route.patch(
  "/update/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updatePaymentStatus,
);

route.get(
  "/getAllPayment",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getAllPayments,
);

route.get(
  "/paymentReport",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.PARENT]),
  getPaymentsReport,
);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  deletePayment,
);

route.post(
  "/paidStudent",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  createPaymentStudentItem,
);

route.get(
  "/getPaidClass",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getStudentPaidClass,
);

route.get(
  "/getUnpaidClass",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getStudentUnpaidClass,
);

export default route;
