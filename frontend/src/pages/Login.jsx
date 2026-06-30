import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-deep)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* decorative rings */}
      {[600, 400, 200].map((s) => (
        <div
          key={s}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: s,
            height: s,
            borderRadius: "50%",
            border: `1px solid rgba(14,54,97,${s === 200 ? 0.2 : s === 400 ? 0.12 : 0.08})`,
            pointerEvents: "none",
          }}
        />
      ))}

      <div
        style={{
          width: "100%",
          maxWidth: 420,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              fontFamily: "'Noto Naskh Arabic',serif",
              fontSize: "1.6rem",
              color: "var(--gold)",
              marginBottom: "0.5rem",
            }}
          >
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </div>
          <div
            style={{
              width: 40,
              height: 1,
              background: "var(--gold-dim)",
              margin: "0.75rem auto",
            }}
          />
          <div
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "2rem",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "var(--color-deep)",
            }}
          >
            MARKIZ
          </div>
          <div
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "1.25rem",
              fontWeight: 600,
              color: "var(--color-anchor)",
              marginTop: "0.35rem",
            }}
          >
            Islamic School Management
          </div>
          <div
            style={{
              fontFamily: "var(--font-sans)",
              color: "var(--text-secondary)",
              fontSize: "1.0625rem",
              marginTop: "0.35rem",
            }}
          >
            Sign in to your account
          </div>
        </div>

        <div className="card" style={{ padding: "2.25rem" }}>
          <div className="card-header">Sign In to Continue</div>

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

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="admin@school.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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
                padding: "0.75rem",
                marginTop: "0.25rem",
              }}
            >
              {loading ? (
                <span className="spinner" style={{ width: 16, height: 16 }} />
              ) : null}
              {loading ? "Signing in..." : "Enter the Portal"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
            <Link
              to="/forgot-password"
              style={{
                color: "var(--gold-dim)",
                fontSize: "0.85rem",
                textDecoration: "none",
                fontFamily: "'Poppins',sans-serif",
                letterSpacing: "0.05em",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "var(--gold)")}
              onMouseLeave={(e) => (e.target.style.color = "var(--gold-dim)")}
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            marginTop: "1.5rem",
            color: "var(--text-muted)",
            fontFamily: "'Poppins',sans-serif",
            fontSize: "0.82rem",
          }}
        >
          Markiz School Management · Knowledge & Faith
        </div>
      </div>
    </div>
  );
}
