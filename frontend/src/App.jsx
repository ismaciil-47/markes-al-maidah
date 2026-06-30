import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ConfirmProvider } from "./context/ConfirmContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";

// Admin pages
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import Teachers from "./pages/Teachers";
import TeacherDetail from "./pages/TeacherDetail";
import Classes from "./pages/Classes";
import Halaqas from "./pages/Halaqas";
import Attendance from "./pages/Attendance";
import Payments from "./pages/Payments";
import Exams from "./pages/Exams";
import Schedule from "./pages/Schedule";
import Notifications from "./pages/Notifications";
import Parents from "./pages/Parents";
import Memorization from "./pages/Memorization";
import Salaries from "./pages/Salaries";
import Subcis from "./pages/Subcis";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import Settings from "./pages/Settings";

// Role portals
import TeacherPortal from "./pages/TeacherPortal";
import ParentPortal from "./pages/ParentPortal";
import StudentPortal from "./pages/StudentPortal";

const Spinner = () => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      background: "var(--bg-deep, #ffffff)",
      color: "var(--color-deep, #141b2d)",
      fontFamily: "var(--font-sans, 'Poppins', sans-serif)",
    }}
  >
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          width: 48,
          height: 48,
          border: "3px solid #0E3661",
          borderTopColor: "transparent",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
          margin: "0 auto 1rem",
        }}
      />
      <span style={{ color: "#0E3661", fontWeight: 600, fontSize: "1rem" }}>
        Loading...
      </span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  </div>
);

// Guard that redirects to role home if already logged in
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user) return <Navigate to="/" replace />;
  return children;
};

// Guard that enforces login + role
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

// Redirects to the correct home based on role
const RoleHome = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "TEACHER") return <Navigate to="/teacher" replace />;
  if (user.role === "PARENT") return <Navigate to="/parent" replace />;
  if (user.role === "STUDENT") return <Navigate to="/student" replace />;
  return <Dashboard />; // ADMIN
};

export default function App() {
  return (
    <AuthProvider>
      <ConfirmProvider>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          {/* Public */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            }
          />

          {/* All authenticated users share the Layout shell */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Role-based home */}
            <Route index element={<RoleHome />} />

            {/* ── TEACHER PORTAL ── */}
            <Route
              path="teacher"
              element={
                <ProtectedRoute roles={["TEACHER"]}>
                  <TeacherPortal />
                </ProtectedRoute>
              }
            />

            {/* ── PARENT PORTAL ── */}
            <Route
              path="parent"
              element={
                <ProtectedRoute roles={["PARENT"]}>
                  <ParentPortal />
                </ProtectedRoute>
              }
            />

            {/* ── STUDENT PORTAL ── */}
            <Route
              path="student"
              element={
                <ProtectedRoute roles={["STUDENT"]}>
                  <StudentPortal />
                </ProtectedRoute>
              }
            />

            {/* ── NOTIFICATIONS (all roles) ── */}
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />

            {/* ── ADMIN ONLY ── */}
            <Route
              path="students"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Students />
                </ProtectedRoute>
              }
            />
            <Route
              path="students/:id"
              element={
                <ProtectedRoute roles={["ADMIN", "TEACHER"]}>
                  <StudentDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="teachers"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Teachers />
                </ProtectedRoute>
              }
            />
            <Route
              path="teachers/:id"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <TeacherDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="classes"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Classes />
                </ProtectedRoute>
              }
            />
            <Route
              path="halaqas"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Halaqas />
                </ProtectedRoute>
              }
            />
            <Route
              path="attendance"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Attendance />
                </ProtectedRoute>
              }
            />
            <Route
              path="memorization"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Memorization />
                </ProtectedRoute>
              }
            />
            <Route
              path="subcis"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Subcis />
                </ProtectedRoute>
              }
            />
            <Route
              path="exams"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Exams />
                </ProtectedRoute>
              }
            />
            <Route
              path="payments"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Payments />
                </ProtectedRoute>
              }
            />
            <Route
              path="salaries"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Salaries />
                </ProtectedRoute>
              }
            />
            <Route
              path="schedule"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Schedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="parents"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Parents />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <Users />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </ConfirmProvider>
    </AuthProvider>
  );
}
