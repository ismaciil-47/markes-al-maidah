import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgetPassword, verifyResetCode, resetPassword } from "../api";

const Card = ({ children }) => (
  <div
    style={{
      minHeight: "100vh",
      background: "var(--bg-deep)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1rem",
    }}
  >
    <div
      style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}
    >
      <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: "1.4rem",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            color: "var(--navy)",
          }}
        >
          MARKIZ
        </div>
        <div
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.85rem",
            marginTop: "0.25rem",
          }}
        >
          Password Recovery
        </div>
      </div>
      {children}
      <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
        <Link
          to="/login"
          style={{
            color: "var(--gold-dim)",
            fontSize: "0.82rem",
            textDecoration: "none",
            fontFamily: "'Poppins',sans-serif",
          }}
        >
          ← Back to Login
        </Link>
      </div>
    </div>
  </div>
);

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=email, 2=code, 3=new password
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleStep1 = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await forgetPassword({ email });
      setSuccess("A reset code has been sent to your email address.");
      setStep(2);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await verifyResetCode({ email, code });
      setSuccess("Code verified! Now set your new password.");
      setStep(3);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleStep3 = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (passwords.newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await resetPassword({
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });
      setSuccess("Password reset successfully! You can now log in.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const StepIndicator = () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0",
        marginBottom: "1.5rem",
      }}
    >
      {[1, 2, 3].map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Poppins',sans-serif",
              fontSize: "0.75rem",
              fontWeight: 700,
              background: step >= s ? "var(--gold)" : "var(--bg-surface)",
              color: step >= s ? "var(--bg-deep)" : "var(--text-muted)",
              border: `2px solid ${step >= s ? "var(--gold)" : "var(--border)"}`,
              transition: "all 0.3s",
            }}
          >
            {s}
          </div>
          {i < 2 && (
            <div
              style={{
                width: 40,
                height: 2,
                background: step > s ? "var(--gold)" : "var(--border)",
                transition: "background 0.3s",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <Card>
      <div className="card" style={{ padding: "2rem" }}>
        <StepIndicator />

        {error && (
          <div
            style={{
              background: "rgba(200,75,75,0.1)",
              border: "1px solid rgba(200,75,75,0.3)",
              borderRadius: "var(--radius)",
              padding: "0.75rem 1rem",
              color: "var(--crimson)",
              fontSize: "0.88rem",
              marginBottom: "1.25rem",
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            style={{
              background: "rgba(45,212,196,0.1)",
              border: "1px solid rgba(45,212,196,0.3)",
              borderRadius: "var(--radius)",
              padding: "0.75rem 1rem",
              color: "var(--teal)",
              fontSize: "0.88rem",
              marginBottom: "1.25rem",
            }}
          >
            {success}
          </div>
        )}

        {/* Step 1 — Email */}
        {step === 1 && (
          <form onSubmit={handleStep1}>
            <div className="card-header" style={{ marginBottom: "1.25rem" }}>
              Enter Your Email
            </div>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.88rem",
                marginBottom: "1.25rem",
                lineHeight: 1.6,
              }}
            >
              Enter the email address associated with your account and we'll
              send you a reset code.
            </p>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "0.7rem",
              }}
            >
              {loading ? (
                <span className="spinner" style={{ width: 16, height: 16 }} />
              ) : (
                "Send Reset Code"
              )}
            </button>
          </form>
        )}

        {/* Step 2 — Verify Code */}
        {step === 2 && (
          <form onSubmit={handleStep2}>
            <div className="card-header" style={{ marginBottom: "1.25rem" }}>
              Enter Reset Code
            </div>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.88rem",
                marginBottom: "1.25rem",
                lineHeight: 1.6,
              }}
            >
              We sent a 6-digit code to{" "}
              <strong style={{ color: "var(--gold)" }}>{email}</strong>. The
              code expires in 2 minutes.
            </p>
            <div className="form-group">
              <label className="form-label">Verification Code</label>
              <input
                type="text"
                className="form-input"
                placeholder="123456"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                style={{
                  fontSize: "1.4rem",
                  letterSpacing: "0.3em",
                  textAlign: "center",
                  fontFamily: "'Poppins',sans-serif",
                }}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || code.length < 4}
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "0.7rem",
              }}
            >
              {loading ? (
                <span className="spinner" style={{ width: 16, height: 16 }} />
              ) : (
                "Verify Code"
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "0.5rem",
                marginTop: "0.6rem",
              }}
              onClick={() => {
                setStep(1);
                setError("");
                setSuccess("");
              }}
            >
              Try different email
            </button>
          </form>
        )}

        {/* Step 3 — New Password */}
        {step === 3 && (
          <form onSubmit={handleStep3}>
            <div className="card-header" style={{ marginBottom: "1.25rem" }}>
              Set New Password
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="At least 6 characters"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Repeat your password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: e.target.value,
                  })
                }
                required
              />
            </div>
            {passwords.newPassword && passwords.confirmPassword && (
              <div
                style={{
                  fontSize: "0.82rem",
                  marginBottom: "1rem",
                  color:
                    passwords.newPassword === passwords.confirmPassword
                      ? "var(--teal)"
                      : "var(--crimson)",
                }}
              >
                {passwords.newPassword === passwords.confirmPassword
                  ? "✓ Passwords match"
                  : "✗ Passwords do not match"}
              </div>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "0.7rem",
              }}
            >
              {loading ? (
                <span className="spinner" style={{ width: 16, height: 16 }} />
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        )}
      </div>
    </Card>
  );
}
