import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { fetchJobsApi } from "../services/api";

const PAGE_SIZE = 4;
const JOB_TYPES = ["Full-time", "Remote", "Part-time", "Contract"];
const EXP_LEVELS = ["Entry Level", "Mid Level", "Senior Level", "Director / Executive"];
const SALARY_RANGES = ["$60k - $80k", "$80k - $120k", "$120k+"];

export default function FindJobs() {
  const { currentUser, showToast } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [location, setLocation] = useState(() => searchParams.get("l") || "");
  const [appliedQuery, setAppliedQuery] = useState(() => searchParams.get("q") || "");
  const [appliedLocation, setAppliedLocation] = useState(() => searchParams.get("l") || "");

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedLevels, setSelectedLevels] = useState([]);
  const [selectedSalaries, setSelectedSalaries] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [applications, setApplications] = useLocalStorage("jobhub_applications", []);

  // Fetch jobs via Axios on mount
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchJobsApi(controller.signal)
      .then((data) => {
        setAllJobs(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          setError("Unable to load jobs. Please try again.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const toggleFilter = useCallback((setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
    setCurrentPage(1);
  }, []);

  const filteredJobs = useMemo(() => {
    const kw = appliedQuery.trim().toLowerCase();
    const loc = appliedLocation.trim().toLowerCase();

    return allJobs.filter((job) => {
      const searchable = [job.title, job.company, job.skills, job.type, job.level]
        .join(" ")
        .toLowerCase();

      const keywordMatch = !kw || searchable.includes(kw);
      const locationMatch = !loc || job.location.toLowerCase().includes(loc);
      const typeMatch = selectedTypes.length === 0 || selectedTypes.includes(job.type);
      const levelMatch = selectedLevels.length === 0 || selectedLevels.includes(job.level);

      const salaryMatch =
        selectedSalaries.length === 0 ||
        selectedSalaries.some((range) => {
          if (range.includes("$60k")) return job.salaryMin <= 80000 && job.salaryMax >= 60000;
          if (range.includes("$80k")) return job.salaryMin <= 120000 && job.salaryMax >= 80000;
          if (range.includes("$120k+")) return job.salaryMax >= 120000;
          return false;
        });

      return keywordMatch && locationMatch && typeMatch && levelMatch && salaryMatch;
    });
  }, [allJobs, appliedQuery, appliedLocation, selectedTypes, selectedLevels, selectedSalaries]);

  const totalPages = Math.ceil(filteredJobs.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const paginatedJobs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, safePage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedQuery(query);
    setAppliedLocation(location);
    setCurrentPage(1);

    const nextParams = new URLSearchParams();
    if (query.trim()) nextParams.set("q", query.trim());
    if (location.trim()) nextParams.set("l", location.trim());
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSelectedTypes([]);
    setSelectedLevels([]);
    setSelectedSalaries([]);
    setQuery("");
    setLocation("");
    setAppliedQuery("");
    setAppliedLocation("");
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasApplied = useCallback(
    (jobId) => {
      if (!currentUser) return false;
      return applications.some((app) => app.userId === currentUser.id && app.jobId === jobId);
    },
    [applications, currentUser]
  );

  const handleApply = useCallback(
    (job) => {
      if (!currentUser) {
        showToast("Please log in before applying for a job.", true);
        navigate("/login");
        return;
      }
      if (hasApplied(job.id)) {
        showToast("You have already applied for this job.", true);
        return;
      }
      setApplications((prev) => [
        ...prev,
        {
          userId: currentUser.id,
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          appliedAt: new Date().toISOString(),
        },
      ]);
      showToast("Demo application saved successfully!");
    },
    [currentUser, hasApplied, navigate, setApplications, showToast]
  );

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <h1>Discover Your Next Career</h1>
          <p>Explore thousands of verified openings across top hiring teams.</p>

          <div className="search-band" style={{ marginTop: "20px" }}>
            <form className="home-search" onSubmit={handleSearchSubmit}>
              <div className="field">
                <span>🔍</span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, skill, or company"
                />
              </div>
              <div className="field">
                <span>📍</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, state, or 'Remote'"
                />
              </div>
              <button type="submit" className="btn btn-primary">Search Jobs</button>
            </form>
          </div>
        </div>
      </header>

      <div className="container filter-wrapper">
        <aside className="filter-sidebar">
          <h3 style={{ marginBottom: "20px" }}>Filter Openings</h3>

          <div className="filter-group">
            <h4>Job Type</h4>
            {JOB_TYPES.map((type) => (
              <label key={type} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(type)}
                  onChange={() => toggleFilter(setSelectedTypes, type)}
                />
                {type}
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Experience Level</h4>
            {EXP_LEVELS.map((level) => (
              <label key={level} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedLevels.includes(level)}
                  onChange={() => toggleFilter(setSelectedLevels, level)}
                />
                {level}
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Salary Range</h4>
            {SALARY_RANGES.map((range) => (
              <label key={range} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedSalaries.includes(range)}
                  onChange={() => toggleFilter(setSelectedSalaries, range)}
                />
                {range}
              </label>
            ))}
          </div>

          <button type="button" className="btn btn-outline btn-block btn-sm" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </aside>

        <main className="job-feed">
          {loading ? (
            <p style={{ color: "var(--text-muted)" }} role="status">Loading jobs...</p>
          ) : error ? (
            <div className="job-card">{error}</div>
          ) : (
            <>
              <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>
                {filteredJobs.length} job{filteredJobs.length === 1 ? "" : "s"} found
              </p>

              {filteredJobs.length === 0 ? (
                <div className="job-card">
                  No matching jobs found. Try another keyword, location or filter.
                </div>
              ) : (
                paginatedJobs.map((job) => {
                  const applied = hasApplied(job.id);
                  return (
                    <div key={job.id} className="job-card">
                      <div>
                        <span className="job-badge">{job.badge}</span>
                        <h3 style={{ margin: "8px 0 4px" }}>{job.title}</h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                          {job.company} • {job.location}
                        </p>
                        <p style={{ marginTop: "12px", fontWeight: 700, color: "var(--accent)" }}>
                          ${job.salaryMin.toLocaleString("en-US")} - ${job.salaryMax.toLocaleString("en-US")} / yr
                        </p>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={applied}
                        onClick={() => handleApply(job)}
                      >
                        {applied ? "Applied ✓" : "Apply Now"}
                      </button>
                    </div>
                  );
                })
              )}

              {totalPages > 1 && (
                <div className="pagination-wrapper">
                  <button
                    type="button"
                    className="btn"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`btn ${page === safePage ? "active" : ""}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="btn"
                    disabled={safePage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}