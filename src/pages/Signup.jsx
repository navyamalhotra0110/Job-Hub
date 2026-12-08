import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useCaptcha } from "../hooks/useCaptcha";
import { hashPassword, generateRandomId } from "../utils/crypto";
import Toast from "../components/Toast";

export default function Signup() {
  const { users, registerUser, showToast } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { captchaCode, userInput, setUserInput, refreshCaptcha, isCaptchaValid } = useCaptcha();

  const passwordStrength = useMemo(() => {
    if (!password) return "";
    const score = [
      password.length >= 8,
      /[A-Z]/.test(password),
      /[a-z]/.test(password),
      /\d/.test(password),
      /[^A-Za-z0-9]/.test(password),
    ].filter(Boolean).length;

    if (score <= 2) return "Password strength: Weak";
    if (score < 5) return "Password strength: Medium";
    return "Password strength: Strong";
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});

    const f = firstName.trim();
    const l = lastName.trim();
    const mail = email.trim().toLowerCase();

    const fail = (field, msg) => {
      setErrors({ [field]: msg });
      showToast(msg, true);
    };

    if (!f) return fail("firstName", "Enter your first name.");
    if (!l) return fail("lastName", "Enter your last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fail("email", "Enter a valid email address.");
    if (users.some((u) => u.email?.toLowerCase() === mail)) {
      return fail("email", "This email is already registered.");
    }
    if (!status) return fail("status", "Please select your current status.");
    if (!resumeFile) return fail("resume", "Please select your resume.");
    if (!/\.(pdf|doc|docx)$/i.test(resumeFile.name)) {
      return fail("resume", "Upload a PDF, DOC or DOCX file.");
    }
    if (resumeFile.size > 5 * 1024 * 1024) {
      return fail("resume", "Resume must be 5 MB or smaller.");
    }

    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongRegex.test(password)) {
      return fail("password", "Use 8+ characters, uppercase, lowercase, number and symbol.");
    }
    if (password !== confirmPwd) return fail("confirmPwd", "Passwords do not match.");

    if (!isCaptchaValid()) {
      refreshCaptcha();
      return fail("captcha", "Incorrect CAPTCHA. Please try again.");
    }
    if (!termsAccepted) return fail("terms", "Please agree to the terms.");

    setSubmitting(true);
    try {
      const salt = generateRandomId();
      const passwordHash = await hashPassword(password, salt);

      registerUser({
        id: generateRandomId(),
        name: `${f} ${l}`,
        firstName: f,
        lastName: l,
        email: mail,
        phone: phone.trim(),
        status,
        resumeName: resumeFile.name,
        passwordSalt: salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      });

      sessionStorage.setItem("jobhub_signup_email", mail);
      showToast("Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1100);
    } catch {
      showToast("Could not save account. Use HTTPS or localhost.", true);
      setSubmitting(false);
    }
  };

  return (
    <div className={`page-wrapper auth-center ${isDark ? "dark" : ""}`}>
      <Toast />
      <section className="auth-section">
        <div className="container">
          <div className="auth-wrap" style={{ maxWidth: "520px" }}>
            <Link to="/" className="auth-back">← Back to Home</Link>
            <div className="auth-card">
              <div className="auth-head">
                <span className="logo-mark-2">
                  <img src="./images/logo.png" alt="JobHub Logo" className="logo-img-2" />
                </span>
                <h1>Create Free Account</h1>
                <p>Start finding your next career milestone today</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-row two-col">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input className="form-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" />
                    {errors.firstName && <div className="jobhub-error">{errors.firstName}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-input" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" />
                    {errors.lastName && <div className="jobhub-error">{errors.lastName}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
                  {errors.email && <div className="jobhub-error">{errors.email}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number (Optional)</label>
                  <input
                    className="form-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Current Status</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="" disabled>Select status...</option>
                    <option value="actively-looking">Actively Looking for Jobs</option>
                    <option value="open">Open to Opportunities</option>
                    <option value="student">Student / Recent Graduate</option>
                  </select>
                  {errors.status && <div className="jobhub-error">{errors.status}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Resume (PDF, DOCX)</label>
                  <input
                    type="file"
                    id="resumeUpload"
                    style={{ display: "none" }}
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                  <label htmlFor="resumeUpload" className="file-label">
                    <span>{resumeFile ? resumeFile.name : "Choose Resume File"}</span>
                  </label>
                  {errors.resume && <div className="jobhub-error">{errors.resume}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Create Password</label>
                  <div className="jobhub-password-wrap">
                    <input
                      className="form-input"
                      type={showPwd ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                    />
                    <button type="button" className="jobhub-eye" onClick={() => setShowPwd((p) => !p)}>
                      {showPwd ? "🙈" : "👁"}
                    </button>
                  </div>
                  {passwordStrength && <div className="jobhub-hint">{passwordStrength}</div>}
                  {errors.password && <div className="jobhub-error">{errors.password}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Re-enter Password</label>
                  <div className="jobhub-password-wrap">
                    <input
                      className="form-input"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      placeholder="Re-enter password"
                    />
                    <button type="button" className="jobhub-eye" onClick={() => setShowConfirm((p) => !p)}>
                      {showConfirm ? "🙈" : "👁"}
                    </button>
                  </div>
                  {errors.confirmPwd && <div className="jobhub-error">{errors.confirmPwd}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Human Verification</label>
                  <div className="captcha-box">
                    <div className="captcha-visual">
                      {captchaCode.split("").map((ch, idx) => (
                        <span key={idx}>{ch}</span>
                      ))}
                    </div>
                    <button type="button" className="jobhub-refresh" onClick={refreshCaptcha}>↻</button>
                    <input
                      className="form-input"
                      type="text"
                      maxLength={5}
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="Code"
                    />
                  </div>
                  {errors.captcha && <div className="jobhub-error">{errors.captcha}</div>}
                </div>

                <div className="form-group">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                    />
                    I agree to the Candidate Terms of Service and Privacy Policy
                  </label>
                  {errors.terms && <div className="jobhub-error">{errors.terms}</div>}
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? "Creating Profile..." : "Create My Profile"}
                </button>
              </form>

              <div className="auth-divider">Or</div>
              <div className="auth-switch">
                Already have an account? <Link to="/login">Log In</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}