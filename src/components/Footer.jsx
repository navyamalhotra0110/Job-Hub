import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo">
              <span className="logo-mark">
                <img src="./images/logo.png" alt="JobHub" className="logo-img" />
              </span>
              JobHub
            </Link>
            <p>Connecting talent with opportunity. Built exclusively to help candidates build meaningful careers.</p>
          </div>

          <div>
            <h4>Job Seekers</h4>
            <ul>
              <li><Link to="/find-jobs">Find Jobs</Link></li>
              <li><Link to="/salary-guide">Salary Guide</Link></li>
              <li><Link to="/company-reviews">Company Reviews</Link></li>
              <li><Link to="/subscription">Upgrade</Link></li>
            </ul>
          </div>

          <div>
            <h4>About Us</h4>
            <p style={{ fontSize: "0.9rem", marginBottom: "12px" }}>
              Learn more about our mission to help job finders worldwide.
            </p>
            <Link to="/about" className="btn btn-outline btn-sm footer-link-btn">
              Read our story
            </Link>
          </div>

          <div>
            <h4>Contact Us</h4>
            <p style={{ fontSize: "0.9rem", marginBottom: "12px" }}>
              Need help with your application? Reach out to support.
            </p>
            <Link to="/contact" className="btn btn-outline btn-sm footer-link-btn">
              Get in touch
            </Link>
          </div>
        </div>
        <div className="footer-bottom">© 2026 JobHub. All Rights Reserved.</div>
      </div>
    </footer>
  );
}