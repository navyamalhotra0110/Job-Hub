import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { currentUser } = useAuth();
  const { openProfileModal } = useOutletContext();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (location.trim()) params.set("l", location.trim());
    navigate(`/find-jobs?${params.toString()}`);
  };

  const firstName = currentUser?.name?.trim().split(/\s+/)[0] || "Candidate";

  return (
    <>
      <section className="search-band">
        <div className="container">
          <form className="home-search" onSubmit={handleSearch}>
            <label className="field">
              🔍
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Job title, keywords, or skills"
                required
              />
            </label>
            <label className="field">
              📍
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder='City, state, or "Remote"'
              />
            </label>
            <button type="submit" className="btn btn-primary">Search Jobs</button>
          </form>
        </div>
      </section>

      <header className="brand-moment">
        <div className="container">
          <div className="brand-lockup">
            <span className="logo-mark-2">
              <img src="./images/logo.png" alt="JobHub Logo" className="logo-img-2" />
            </span>
            <span className="brand-word">
              Job<span className="hub">Hub</span>
            </span>
          </div>
          <h1>Your dream job is just one search away</h1>
          <p className="tagline">
            Empowering job seekers worldwide. Track applications, discover salary insights, and land your next role effortlessly.
          </p>
        </div>
      </header>

      <section className="role-section">
        <div className="container">
          <div className="role-grid">
            {currentUser ? (
              <>
                <div className="card role-card">
                  <p className="role-label">Welcome back, {firstName}!</p>
                  <h3>Explore Job Opportunities</h3>
                  <p className="role-desc">
                    Discover jobs that match your skills and career goals.
                  </p>
                  <Link to="/find-jobs" className="btn btn-primary btn-block">Browse Jobs</Link>
                </div>

                <div className="card role-card">
                  <p className="role-label">Your JobHub Account</p>
                  <h3>Manage Your Profile</h3>
                  <p className="role-desc">
                    View and update your personal details, contact information and career status.
                  </p>
                  <button type="button" className="btn btn-outline btn-block" onClick={openProfileModal}>
                    Edit Profile
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="card role-card">
                  <p className="role-label">New Job Seeker?</p>
                  <h3>Create your candidate profile</h3>
                  <p className="role-desc">
                    Upload your resume, set job alerts, and apply to job opportunities.
                  </p>
                  <Link to="/signup" className="btn btn-primary btn-block">Sign Up Free</Link>
                </div>

                <div className="card role-card">
                  <p className="role-label">Returning Candidate</p>
                  <h3>Access your portal</h3>
                  <p className="role-desc">
                    Log in to view your profile and explore opportunities.
                  </p>
                  <Link to="/login" className="btn btn-outline btn-block">Log In</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}