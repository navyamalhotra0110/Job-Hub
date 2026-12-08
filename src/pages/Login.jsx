import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useCaptcha } from "../hooks/useCaptcha";
import { hashPassword } from "../utils/crypto";
import Toast from "../components/Toast";

export default function Login() {
  const { users, loginUser, showToast } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { captchaCode, userInput, setUserInput, refreshCaptcha, isCaptchaValid } = useCaptcha();

  useEffect(() => {
    const prefill = sessionStorage.getItem("jobhub_signup_email");
    if (prefill) {
      setEmail(prefill);
      sessionStorage.removeItem("jobhub_signup_email");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});

    const mail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setErrors({ email: "Enter a valid email address." });
      return showToast("Enter a valid email address.", true);
    }

    if (!password) {
      setErrors({ password: "Enter your password." });
      return showToast("Enter your password.", true);
    }

    if (!isCaptchaValid()) {
      refreshCaptcha();
      setErrors({ captcha: "Incorrect CAPTCHA. Please try again." });
      return showToast("Incorrect CAPTCHA. Please try again.", true);
    }

    setSubmitting(true);
    try {
      const foundUser = users.find((u) => u.email?.toLowerCase() === mail);
      const isValid =
        foundUser?.passwordSalt &&
        foundUser?.passwordHash &&
        (await hashPassword(password, foundUser.passwordSalt)) === foundUser.passwordHash;

      if (!isValid) {
        refreshCaptcha();
        setErrors({ password: "Invalid email or password." });
        showToast("Invalid email or password.", true);
        setSubmitting(false);
        return;
      }

      loginUser(foundUser, remember);
      showToast(`Login successful! Welcome back, ${foundUser.firstName || foundUser.name}!`);
      setTimeout(() => navigate("/"), 900);
    } catch {
      showToast("Login failed. Please use HTTPS or localhost.", true);
      setSubmitting(false);
    }
  };

  return (
    <div className={`page-wrapper auth-center ${isDark ? "dark" : ""}`}>
      <Toast />
      <section className="auth-section">
        <div className="container">
          <div className="auth-wrap">
            <Link to="/" className="auth-back">← Back to Home</Link>
            <div className="auth-card">
              <div className="auth-head">
                <span className="logo-mark-2">
                  <img src="./images/logo.png" alt="JobHub Logo" className="logo-img-2" />
                </span>
                <h1>Candidate Login</h1>
                <p>Log in to manage your applications and search roles</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    className="form-input"
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                  {errors.email && <div className="jobhub-error">{errors.email}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="password">Password</label>
                  <div className="jobhub-password-wrap">
                    <input
                      className="form-input"
                      type={showPwd ? "text" : "password"}
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      className="jobhub-eye"
                      onClick={() => setShowPwd((p) => !p)}
                      aria-label={showPwd ? "Hide password" : "Show password"}
                    >
                      {showPwd ? "🙈" : "👁"}
                    </button>
                  </div>
                  {errors.password && <div className="jobhub-error">{errors.password}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Security Check</label>
                  <div className="captcha-box">
                    <div className="captcha-visual">
                      {captchaCode.split("").map((ch, idx) => (
                        <span key={idx}>{ch}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="jobhub-refresh"
                      onClick={refreshCaptcha}
                      aria-label="Refresh CAPTCHA"
                    >
                      ↻
                    </button>
                    <input
                      className="form-input"
                      type="text"
                      maxLength={5}
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="Enter code"
                    />
                  </div>
                  {errors.captcha && <div className="jobhub-error">{errors.captcha}</div>}
                </div>

                <div className="form-options-row">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <a
                    href="#forgot"
                    style={{ color: "var(--accent)", fontWeight: 600 }}
                    onClick={(e) => {
                      e.preventDefault();
                      showToast("Password reset requires a secure backend. Please contact support.", true);
                    }}
                  >
                    Forgot password?
                  </a>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? "Logging in..." : "Log In to Portal"}
                </button>
              </form>

              <div className="auth-divider">Or</div>
              <div className="auth-switch">
                Don't have an account? <Link to="/signup">Create free account</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}