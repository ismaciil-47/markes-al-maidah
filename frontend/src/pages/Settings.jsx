import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateUserBySelf, changePassword } from "../api";
import { useToast, ToastContainer } from "../components/Toast";
import { useConfirm } from "../context/ConfirmContext";

const THEMES = [
  { id: "snow-anchor", label: "Snow & Anchor", bg: "#ffffff", accent: "#0e3661" },
  { id: "sail-cloth", label: "Sail Cloth", bg: "#f2f2f2", accent: "#0e3661" },
  { id: "deep-sea", label: "Deep Sea", bg: "#141b2d", accent: "#ffffff" },
  { id: "anchor-dark", label: "Anchor Dark", bg: "#0e3661", accent: "#ffffff" },
];
const ROLE_COLORS = {
  ADMIN: "var(--gold)",
  TEACHER: "var(--color-deep)",
  STUDENT: "var(--color-anchor)",
  PARENT: "#5a6b7d",
};

export default function Settings() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState("profile");
  const { toasts, addToast } = useToast();
  const confirm = useConfirm();
  const [saving, setSaving] = useState(false);

  // Profile — uses PATCH /api/users/selfUpdate  body: { fullName, phone }
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
  });

  // Password — uses PATCH /api/users/changePass  body: { oldPassword, newPassword, confirm }
  const [pwForm, setPwForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [showPw, setShowPw] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  // Appearance
  const [selectedTheme, setSelectedTheme] = useState("snow-anchor");
  const [fontSize, setFontSize] = useState("medium");
  const [compactMode, setCompactMode] = useState(false);

  const handleUpdateProfile = async () => {
    if (!profileForm.fullName) return addToast("Name cannot be empty", "error");
    setSaving(true);
    try {
      await updateUserBySelf({
        fullName: profileForm.fullName,
        phone: profileForm.phone,
      });
      addToast("Profile updated successfully");
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!pwForm.oldPassword || !pwForm.newPassword || !pwForm.confirm)
      return addToast("Please fill all fields", "error");
    if (pwForm.newPassword !== pwForm.confirm)
      return addToast("New passwords do not match", "error");
    if (pwForm.newPassword.length < 6)
      return addToast("Password must be at least 6 characters", "error");
    setSaving(true);
    try {
      await changePassword({
        oldPassword: pwForm.oldPassword,
        newPassword: pwForm.newPassword,
        confirm: pwForm.confirm,
      });
      addToast("Password changed successfully");
      setPwForm({ oldPassword: "", newPassword: "", confirm: "" });
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const applyTheme = (theme) => {
    setSelectedTheme(theme.id);
    document.documentElement.style.setProperty("--gold", theme.accent);
    document.documentElement.style.setProperty("--bg-deep", theme.bg);
    addToast(`Theme: ${theme.label}`);
  };

  const NAV = [
    { id: "profile", icon: "◎", label: "Profile" },
    { id: "password", icon: "◈", label: "Password" },
    { id: "appearance", icon: "◉", label: "Appearance" },
    { id: "account", icon: "◇", label: "Account" },
  ];

  const PwField = ({ label, field, showKey }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{ position: "relative" }}>
        <input
          className="form-input"
          type={showPw[showKey] ? "text" : "password"}
          placeholder="••••••••"
          value={pwForm[field]}
          onChange={(e) => setPwForm({ ...pwForm, [field]: e.target.value })}
          style={{ paddingRight: "3.5rem" }}
        />

        <button
          type="button"
          onClick={() => setShowPw({ ...showPw, [showKey]: !showPw[showKey] })}
          style={{
            position: "absolute",
            right: "0.75rem",
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            fontSize: "0.78rem",
            fontFamily: "'Poppins',sans-serif",
          }}
        >
          {showPw[showKey] ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "220px 1fr",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        {/* Sidebar */}
        <div
          className="card"
          style={{ padding: 0, position: "sticky", top: "1rem" }}
        >
          {/* Avatar */}
          <div
            style={{
              padding: "1.5rem",
              borderBottom: "1px solid var(--border)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                margin: "0 auto 0.75rem",
                background: `${ROLE_COLORS[user?.role] || "var(--gold)"}22`,
                border: `2px solid ${ROLE_COLORS[user?.role] || "var(--gold)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Poppins',sans-serif",
                fontSize: "1.6rem",
                color: ROLE_COLORS[user?.role] || "var(--gold)",
              }}
            >
              {(user?.fullName || "?")[0]}
            </div>
            <div
              style={{
                fontWeight: 500,
                color: "var(--text-primary)",
                marginBottom: "0.2rem",
              }}
            >
              {user?.fullName}
            </div>
            <div
              style={{
                fontFamily: "'Poppins',sans-serif",
                fontSize: "0.65rem",
                letterSpacing: "0.1em",
                color: ROLE_COLORS[user?.role] || "var(--gold)",
              }}
            >
              {user?.role}
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                marginTop: "0.2rem",
              }}
            >
              {user?.email}
            </div>
          </div>
          {/* Nav */}
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                width: "100%",
                padding: "0.85rem 1.25rem",
                background:
                  tab === item.id ? "rgba(14,54,97,0.08)" : "transparent",
                border: "none",
                borderRight: `2px solid ${tab === item.id ? "var(--gold)" : "transparent"}`,
                color:
                  tab === item.id ? "var(--gold)" : "var(--text-secondary)",
                cursor: "pointer",
                fontFamily: "'Poppins',sans-serif",
                fontSize: "0.75rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                textAlign: "left",
                transition: "all 0.15s",
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {/* ── Profile Tab ── */}
          {tab === "profile" && (
            <div className="card">
              <div className="card-header">Profile Information</div>
              <div style={{ maxWidth: 480 }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-input"
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        fullName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    className="form-input"
                    value={user?.email || ""}
                    disabled
                    style={{ opacity: 0.5, cursor: "not-allowed" }}
                  />
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-muted)",
                      marginTop: "0.25rem",
                    }}
                  >
                    Email cannot be changed here. Contact an admin.
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    className="form-input"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    placeholder="+252..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <div
                    style={{
                      padding: "0.6rem 0.85rem",
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Poppins',sans-serif",
                        fontSize: "0.78rem",
                        color: ROLE_COLORS[user?.role] || "var(--gold)",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {user?.role}
                    </span>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      — Managed by admin
                    </span>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleUpdateProfile}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {/* ── Password Tab ── */}
          {tab === "password" && (
            <div className="card">
              <div className="card-header">Change Password</div>
              <div style={{ maxWidth: 420 }}>
                <div
                  style={{
                    background: "rgba(14,54,97,0.05)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    padding: "0.85rem 1rem",
                    marginBottom: "1.25rem",
                    fontSize: "0.84rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  🔒 Use at least 6 characters for a strong password.
                </div>
                <PwField
                  label="Current Password"
                  field="oldPassword"
                  showKey="old"
                />
                <PwField
                  label="New Password"
                  field="newPassword"
                  showKey="new"
                />
                <PwField
                  label="Confirm New Password"
                  field="confirm"
                  showKey="confirm"
                />{" "}
                {pwForm.newPassword && pwForm.confirm && (
                  <div
                    style={{
                      fontSize: "0.82rem",
                      marginBottom: "1rem",
                      color:
                        pwForm.newPassword === pwForm.confirm
                          ? "var(--teal)"
                          : "var(--crimson)",
                    }}
                  >
                    {pwForm.newPassword === pwForm.confirm
                      ? "✓ Passwords match"
                      : "✗ Passwords do not match"}
                  </div>
                )}
                <button
                  className="btn btn-primary"
                  onClick={handleChangePassword}
                  disabled={saving}
                >
                  {saving ? "Changing..." : "Change Password"}
                </button>
              </div>
            </div>
          )}

          {/* ── Appearance Tab ── */}
          {tab === "appearance" && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
              }}
            >
              <div className="card">
                <div className="card-header">Color Theme</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.75rem",
                  }}
                >
                  {THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => applyTheme(theme)}
                      style={{
                        padding: "1rem",
                        borderRadius: "var(--radius)",
                        cursor: "pointer",
                        border: `2px solid ${selectedTheme === theme.id ? theme.accent : "var(--border)"}`,
                        background:
                          selectedTheme === theme.id
                            ? `${theme.accent}12`
                            : "var(--bg-surface)",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        transition: "all 0.2s",
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: `radial-gradient(circle at 35% 35%,${theme.accent},${theme.bg})`,
                          border: `2px solid ${theme.accent}`,
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ textAlign: "left" }}>
                        <div
                          style={{
                            fontFamily: "'Poppins',sans-serif",
                            fontSize: "0.75rem",
                            letterSpacing: "0.1em",
                            color:
                              selectedTheme === theme.id
                                ? theme.accent
                                : "var(--text-primary)",
                          }}
                        >
                          {theme.label}
                        </div>
                        <div
                          style={{
                            fontSize: "0.68rem",
                            color: "var(--text-muted)",
                            marginTop: "0.1rem",
                          }}
                        >
                          {theme.accent}
                        </div>
                      </div>
                      {selectedTheme === theme.id && (
                        <span
                          style={{ marginLeft: "auto", color: theme.accent }}
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">Font Size</div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  {["small", "medium", "large"].map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setFontSize(size);
                        const s = {
                          small: "14px",
                          medium: "16px",
                          large: "18px",
                        };
                        document.documentElement.style.setProperty(
                          "font-size",
                          s[size],
                        );
                        addToast(`Font: ${size}`);
                      }}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        border: `1px solid ${fontSize === size ? "var(--gold)" : "var(--border)"}`,
                        background:
                          fontSize === size
                            ? "rgba(14,54,97,0.1)"
                            : "var(--bg-surface)",
                        color:
                          fontSize === size
                            ? "var(--gold)"
                            : "var(--text-secondary)",
                        borderRadius: "var(--radius)",
                        cursor: "pointer",
                        fontFamily: "'Poppins',sans-serif",
                        fontSize: "0.75rem",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">Display</div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--text-primary)",
                      }}
                    >
                      Compact Mode
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        marginTop: "0.1rem",
                      }}
                    >
                      Reduce padding and spacing throughout the app
                    </div>
                  </div>
                  <div
                    onClick={() => setCompactMode(!compactMode)}
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      cursor: "pointer",
                      transition: "all 0.2s",
                      flexShrink: 0,
                      background: compactMode
                        ? "var(--gold)"
                        : "var(--bg-surface)",
                      border: `1px solid ${compactMode ? "var(--gold)" : "var(--border)"}`,
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "white",
                        position: "absolute",
                        top: 2,
                        left: compactMode ? 22 : 2,
                        transition: "left 0.2s",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                      }}
                    />
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* ── Account Tab ── */}
          {tab === "account" && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
              }}
            >
              <div className="card">
                <div className="card-header">Account Details</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.75rem",
                  }}
                >
                  {[
                    { label: "User ID", value: `#${user?.id}` },
                    { label: "Role", value: user?.role },
                    {
                      label: "Status",
                      value: user?.isActive ? "Active" : "Inactive",
                    },
                    {
                      label: "Email Verified",
                      value: user?.isEmailVerify
                        ? "✓ Verified"
                        : "Not Verified",
                    },
                    {
                      label: "Member Since",
                      value: user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—",
                    },
                    {
                      label: "Last Updated",
                      value: user?.updatedAt
                        ? new Date(user.updatedAt).toLocaleDateString()
                        : "—",
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      style={{
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius)",
                        padding: "0.75rem 1rem",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "'Poppins',sans-serif",
                          fontSize: "0.65rem",
                          color: "var(--text-muted)",
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {label}
                      </div>
                      <div
                        style={{
                          fontSize: "0.88rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        {value || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="card"
                style={{ border: "1px solid rgba(200,75,75,0.2)" }}
              >
                <div
                  className="card-header"
                  style={{ color: "var(--crimson)" }}
                >
                  Danger Zone
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.85rem 1rem",
                    background: "rgba(200,75,75,0.05)",
                    borderRadius: "var(--radius)",
                    border: "1px solid rgba(200,75,75,0.15)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--text-primary)",
                        fontWeight: 500,
                      }}
                    >
                      Sign Out
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Log out of your current session
                    </div>
                  </div>
                  <button
                    className="btn btn-danger"
                    onClick={async () => {
                      const ok = await confirm(
                        "Are you sure you want to sign out?",
                        { title: "Sign Out", confirmLabel: "Sign Out", variant: "warning" },
                      );
                      if (ok) logout();
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
