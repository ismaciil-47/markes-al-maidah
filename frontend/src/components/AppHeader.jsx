import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/teacher": "Dashboard",
  "/parent": "My Children",
  "/student": "My Profile",
  "/students": "Students",
  "/teachers": "Teachers",
  "/classes": "Classes",
  "/halaqas": "Halaqas",
  "/subcis": "Subcis",
  "/memorization": "Memorization",
  "/attendance": "Attendance",
  "/exams": "Exams",
  "/schedule": "Schedule",
  "/parents": "Parents",
  "/payments": "Payments",
  "/salaries": "Salaries",
  "/notifications": "Notifications",
  "/reports": "Reports",
  "/users": "Users",
  "/settings": "Settings",
};

const ROLE_LABELS = {
  ADMIN: "Super admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

function resolveTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/students/")) return "Student Details";
  if (pathname.startsWith("/teachers/")) return "Teacher Details";
  return "Dashboard";
}

export default function AppHeader({ onMenuClick, searchQuery, onSearchChange }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const title = resolveTitle(pathname);
  const role = user?.role || "ADMIN";

  return (
    <header className="app-header">
      <div className="app-header__left">
        <button
          type="button"
          className="app-header__menu"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          <span />
          <span />
          <span />
        </button>
        <h1 className="app-header__title">{title}</h1>
      </div>

      <div className="app-header__search">
        <span className="app-header__search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          className="app-header__search-input"
          placeholder="Search here"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          aria-label="Search"
        />
      </div>

      <div className="app-header__profile">
        <div className="app-header__avatar">
          {user?.fullName?.[0]?.toUpperCase() || "?"}
        </div>
        <div className="app-header__profile-text">
          <div className="app-header__profile-name">
            {user?.fullName || "User"}
          </div>
          <div className="app-header__profile-role">
            {ROLE_LABELS[role] || role}
          </div>
        </div>
      </div>
    </header>
  );
}
