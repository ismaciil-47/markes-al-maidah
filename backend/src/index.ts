import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// Soo rarista Configuration-ka (Waa inay ugu sarreysaa)
dotenv.config();

import userRouter from "./routes/auth.routes.js";
import teacherRoute from "./routes/teacher.routes.js";
import studentRouter from "./routes/student.routes.js";
import classRouter from "./routes/class.routes.js";
import memorizationTarget from "./routes/memrozie.routes.js";
import parent from "./routes/parent.routes.js";
import subcis from "./routes/subcis.routes.js";
import payment from "./routes/payment.routes.js";
import schedule from "./routes/schedule.routes.js";
import salary from "./routes/teacherSalary.routes.js";
import halaqa from "./routes/halaqa.routes.js";
import exams from "./routes/exam.routes.js";
import atttendance from "./routes/attendance.routes.js";
import notification from "./routes/notification.routes.js";
import results from "./routes/result.routes.js";

import "./job/memorizeCron.js";

const app = express();

// 1. CORS OPTIONS (Waa inay ka sarreeyaan dhamaan xogaha kale iyo routes-ka)
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "https://markiz-management-system-client.vercel.app",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // Tani waxay xallisaa dhibaatada badanaa ka dhalata PUT/DELETE (Edit-ka)

// 2. MIDDLEWARES-KA XOGTA
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// 3. API ROUTES
app.use("/api/users", userRouter);
app.use("/api/teachers", teacherRoute);
app.use("/api/students", studentRouter);
app.use("/api/classes", classRouter);
app.use("/api/memorization-targets", memorizationTarget);
app.use("/api/parents", parent);
app.use("/api/subcis", subcis);
app.use("/api/payments", payment);
app.use("/api/schedule", schedule);
app.use("/api/salaries", salary);
app.use("/api/halaqas", halaqa);
app.use("/api/exams", exams);
app.use("/api/attendances", atttendance);
app.use("/api/notifications", notification);
app.use("/api/results", results);

// 4. SERVER PORT
const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;