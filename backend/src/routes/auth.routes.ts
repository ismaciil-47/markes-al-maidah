import { Router } from "express";
import { loginSchema, signupSchemas } from "../schemas/auth.schemas.js";
import { validateMiddleware } from "../middlewares/validate.middleware.js";
import {
  changeImage,
  changeRole,
  deleteUserByAdmin,
  deleteUserBySelf,
  forgetPassword,
  getAllusers,
  getSingleUser,
  getUserRecyclePin,
  loginUser,
  refreshToken,
  registerUser,
  resetPassword,
  restorUser,
  sendEmailCode,
  sendEmailMessages,
  sendPhoneCode,
  updateName,
  updateSome,
  updateUserByAdmin,
  updateUserByself,
  userDeleteTemporery,
  verfyPhone,
  verifyEmail,
  verifyResetCode,
  whoami,
} from "../controllers/auth.controller.js";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { authorized } from "../middlewares/authorized.middleware.js";
import multer from "multer";
import { Role } from "../generated/prisma/index.js";
const route = Router();

route.post("/create", registerUser);
route.post("/login", loginSchema, validateMiddleware, loginUser);

route.get("/whoami", authenticationMiddleware, whoami);

route.put(
  "/deleteTemp/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  userDeleteTemporery,
);

route.get(
  "/recyclebin",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getUserRecyclePin,
);

route.patch(
  "/restore/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  restorUser,
);

route.patch(
  "/adminUpdate",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  updateUserByAdmin,
);

route.patch(
  "/selfUpdate",
  authenticationMiddleware,
  authorized([Role.ADMIN, Role.PARENT, Role.STUDENT, Role.TEACHER]),
  updateUserByself,
);

route.patch("/changePass", authenticationMiddleware, updateSome);

route.patch("/changeName", authenticationMiddleware, updateName);

route.delete(
  "/delete/:id",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  deleteUserByAdmin,
);

route.delete("/deleteSelf/:id", authenticationMiddleware, deleteUserBySelf);

route.patch(
  "/changeRole",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  changeRole,
);

route.post("/sendEmailCode", authenticationMiddleware, sendEmailCode);

route.post("/sendPhoneCode", authenticationMiddleware, sendPhoneCode);

route.patch("/verifyEmail", verifyEmail);

route.patch("/verifyPhone", authenticationMiddleware, verfyPhone);

route.patch("/verifyReset", verifyResetCode);

route.patch("/resetPassword", resetPassword);

route.get("/refresh", refreshToken);

route.post("/sendEmailMessage", sendEmailMessages);

route.post("/forgetPassword", forgetPassword);

route.get(
  "/getAll",
  authenticationMiddleware,
  authorized([Role.ADMIN]),
  getAllusers,
);

route.get("/getSignle/:id", authenticationMiddleware, getSingleUser);

route.patch("/changeImage", authenticationMiddleware, changeImage);

export default route;
