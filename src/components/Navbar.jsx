import { useState, useEffect, useRef } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onOpenProfile }) {
  const { isDark, toggleTheme } = useTheme();
  const { currentUser, logoutUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <nav className="site-nav">
      <div className="container nav-container">
        <Link to="/" className="logo" onClick={closeMenus}>
          <span className="logo-mark">
            <img src="./images/logo.png" alt="JobHub" className="logo-img" />
          </span>
          <span className="logo-text">JobHub</span>
        </Link>

        <ul className={`nav-links ${mobileMenuOpen ? "open" : ""}`}>
          <li><NavLink to="/" end onClick={closeMenus}>Home</NavLink></li>
          <li><NavLink to="/find-jobs" onClick={closeMenus}>Find Jobs</NavLink></li>
          <li><NavLink to="/company-reviews" onClick={closeMenus}>Company Reviews</NavLink></li>
          <li><NavLink to="/salary-guide" onClick={closeMenus}>Salary Guide</NavLink></li>
          <li><NavLink to="/subscription" onClick={closeMenus}>Upgrade</NavLink></li>
        </ul>

        <div className="nav-right">
          <button
            type="button"
            className="icon-btn theme-label"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDark ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 2.5v2.4M12 19.1v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <div className="profile-wrap" ref={profileRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-label="Account menu"
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
                <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>

            {profileOpen && (
              <div className="profile-menu">
                {currentUser ? (
                  <>
                    <p className="profile-menu-title">My Profile</p>
                    <strong>{currentUser.name || "Candidate"}</strong>
                    <p className="jobhub-profile-email">{currentUser.email}</p>
                    <button
                      type="button"
                      className="btn btn-outline btn-block btn-sm"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenProfile();
                      }}
                    >
                      View / Edit Profile
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-block btn-sm"
                      onClick={() => {
                        setProfileOpen(false);
                        logoutUser();
                      }}
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <p className="profile-menu-title">Welcome to JobHub</p>
                    <Link to="/login" className="btn btn-primary btn-block btn-sm" onClick={closeMenus}>
                      Log In
                    </Link>
                    <Link to="/signup" className="btn btn-outline btn-block btn-sm" onClick={closeMenus}>
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`nav-toggle ${mobileMenuOpen ? "open" : ""}`}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Open menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </nav>
  );
}