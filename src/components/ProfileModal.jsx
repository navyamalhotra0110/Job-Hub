import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";

export default function ProfileModal({ isOpen, onClose }) {
  const { currentUser, getFullUserRecord, updateUserProfile, logoutUser, showToast, users } = useAuth();
  const record = currentUser ? getFullUserRecord(currentUser.id) : null;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("student");
  const [error, setError] = useState("");

  const firstInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && record) {
      setFirstName(record.firstName || record.name?.split(" ")[0] || "");
      setLastName(record.lastName || record.name?.split(" ").slice(1).join(" ") || "");
      setEmail(record.email || "");
      setPhone(record.phone || "");
      setStatus(record.status || "student");
      setError("");
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [isOpen, record]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const f = firstName.trim();
    const l = lastName.trim();
    const m = email.trim().toLowerCase();
    const p = phone.trim();

    if (!f || !l) return setError("Enter your first and last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return setError("Enter a valid email address.");
    if (p && !/^[6-9]\d{9}$/.test(p)) return setError("Enter a valid 10-digit phone number.");
    if (users.some((u) => u.id !== record.id && u.email?.toLowerCase() === m)) {
      return setError("Email already registered.");
    }

    updateUserProfile(record.id, {
      firstName: f,
      lastName: l,
      name: `${f} ${l}`,
      email: m,
      phone: p,
      status,
    });

    showToast("Profile updated successfully!");
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="profileModalTitle">
        <div className="modal-header">
          <h2 id="profileModalTitle">My Profile</h2>
          <button type="button" className="modal-close" aria-label="Close profile" onClick={onClose}>
            ×
          </button>
        </div>
        <p style={{ color: "var(--text-muted)", marginBottom: "18px", fontSize: "0.9rem" }}>
          Your candidate details
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">First Name</label>
            <input
              ref={firstInputRef}
              className="form-input"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Last Name</label>
            <input
              className="form-input"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number (optional)</label>
            <input
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              maxLength={10}
              inputMode="numeric"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Current Status</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="actively-looking">Actively Looking for Jobs</option>
              <option value="open">Open to Opportunities</option>
              <option value="student">Student / Recent Graduate</option>
            </select>
          </div>

          <p className="jobhub-hint" style={{ marginBottom: "12px" }}>
            Resume: {record.resumeName || "Not recorded"} (file itself is not stored)
          </p>

          {error && <p className="jobhub-error" role="alert" style={{ marginBottom: "12px" }}>{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" style={{ marginBottom: "10px" }}>
            Save Changes
          </button>
          <button type="button" className="btn btn-outline btn-block" onClick={() => { onClose(); logoutUser(); }}>
            Log Out
          </button>
        </form>
      </section>
    </div>
  );
}