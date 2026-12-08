import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { submitContactMessageFetch } from "../services/api";

export default function Contact() {
  const { showToast } = useAuth();
  const [sending, setSending] = useState(false);

  // Uncontrolled Form Refs
  const formRef = useRef(null);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: nameRef.current.value.trim(),
      email: emailRef.current.value.trim(),
      subject: subjectRef.current.value,
      message: messageRef.current.value.trim(),
    };

    if (!payload.name || !payload.email || !payload.subject || payload.message.length < 10) {
      showToast("Please complete all fields (message min 10 chars).", true);
      return;
    }

    setSending(true);
    await submitContactMessageFetch(payload);
    setSending(false);
    formRef.current.reset();
    showToast("Support message sent successfully!");
  };

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Candidate Support</span>
          <h1>We're Here to Help</h1>
          <p>Have a question about your profile or need technical support? Get in touch with our team.</p>
        </div>
      </header>

      <section>
        <div className="container">
          <div className="contact-grid">
            <div className="card contact-info-card">
              <h2 style={{ marginBottom: "8px" }}>JobHub Headquarters</h2>
              <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
                Reach out through any of our channels below.
              </p>

              <div className="contact-item">
                <div className="contact-icon">📍</div>
                <div>
                  <h4>Office Location</h4>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    100 Innovation Way, Suite 400<br />San Francisco, CA 94105
                  </p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">✉️</div>
                <div>
                  <h4>Support Email</h4>
                  <a href="mailto:support@jobhub.com" style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    support@jobhub.com
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">📞</div>
                <div>
                  <h4>Phone Line</h4>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>+1 (800) 555-JOBHUB</p>
                </div>
              </div>

              <div style={{ marginTop: "28px", paddingTop: "20px", borderTop: "1px solid var(--border)" }}>
                <h4 style={{ marginBottom: "12px" }}>Support Hours</h4>
                <div className="hours-row"><span>Monday – Friday</span><span>8:00 AM – 8:00 PM EST</span></div>
                <div className="hours-row"><span>Saturday</span><span>9:00 AM – 5:00 PM EST</span></div>
                <div className="hours-row"><span>Sunday</span><span>Closed</span></div>
              </div>
            </div>

            <div className="card contact-form-card">
              <h2 style={{ marginBottom: "16px" }}>Send Us a Message</h2>
              <form ref={formRef} onSubmit={handleSubmit}>
                <div className="form-row two-col">
                  <div className="form-group">
                    <label className="form-label">Your Full Name</label>
                    <input ref={nameRef} className="form-input" type="text" placeholder="John Doe" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Email</label>
                    <input ref={emailRef} className="form-input" type="email" placeholder="john@example.com" required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select ref={subjectRef} className="form-select" defaultValue="" required>
                    <option value="" disabled>Select an option...</option>
                    <option value="account">Account & Profile Issues</option>
                    <option value="application">Job Application Help</option>
                    <option value="feedback">Website Feedback</option>
                    <option value="other">Other Inquiry</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea ref={messageRef} className="form-textarea" placeholder="How can we assist you today?" required minLength={10} />
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}