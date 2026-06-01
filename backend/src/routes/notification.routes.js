import { Router } from "express";
import { authenticationMiddleware } from "../middlewares/auth.middleware.js";
import { createNotification, getMessage, } from "../controllers/notification.controller.js";
const route = Router();
route.post("/send", authenticationMiddleware, createNotification);
route.get("/recieve", authenticationMiddleware, getMessage);
export default route;
//# sourceMappingURL=notification.routes.js.map