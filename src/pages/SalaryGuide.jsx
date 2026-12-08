import { useState, useMemo, useRef } from "react";
import { SALARIES_DATA } from "../services/api";

const LOCATIONS = {
  india: { label: "India Average", factor: 1 },
  chandigarh: { label: "Chandigarh / Mohali", factor: 0.85 },
  delhi: { label: "Delhi NCR", factor: 1.1 },
  bengaluru: { label: "Bengaluru", factor: 1.2 },
  hyderabad: { label: "Hyderabad", factor: 1.1 },
  mumbai: { label: "Mumbai", factor: 1.15 },
  pune: { label: "Pune", factor: 1.05 },
  other: { label: "Other Cities", factor: 0.9 },
};

const EXP_LABELS = {
  fresher: "Fresher (0–2 years)",
  mid: "Mid-Level (3–6 years)",
  senior: "Senior (7+ years)",
};

const formatINR = (amount) => "₹" + Math.round(amount).toLocaleString("en-IN");
const formatLPA = (amount) => "₹" + Number(amount.toFixed(1)).toLocaleString("en-IN") + " LPA";

export default function SalaryGuide() {
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [experience, setExperience] = useState("mid");
  const [location, setLocation] = useState("india");
  const [sortBy, setSortBy] = useState("default");

  const resultPanelRef = useRef(null);

  const calcSalary = (role) => role[experience] * LOCATIONS[location].factor;

  const categoryStats = useMemo(() => {
    const avg = (cat) => {
      const items = SALARIES_DATA.filter((r) => r.category === cat);
      const sum = items.reduce((acc, r) => acc + r[experience] * LOCATIONS[location].factor, 0);
      return items.length ? sum / items.length : 0;
    };
    return [
      { num: formatLPA(avg("Software")), label: "Avg Software Role" },
      { num: formatLPA(avg("Design")), label: "Avg Design Role" },
      { num: formatLPA(avg("Product")), label: "Avg Product Role" },
      { num: String(SALARIES_DATA.length), label: "Roles in Demo Dataset" },
    ];
  }, [experience, location]);

  const matchingRoles = useMemo(() => {
    const q = activeQuery.toLowerCase();
    const filtered = SALARIES_DATA.filter(
      (r) => r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );

    if (sortBy === "highest") {
      return [...filtered].sort((a, b) => calcSalary(b) - calcSalary(a));
    }
    if (sortBy === "lowest") {
      return [...filtered].sort((a, b) => calcSalary(a) - calcSalary(b));
    }
    if (sortBy === "title") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [activeQuery, experience, location, sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setActiveQuery(trimmed);
    if (trimmed) {
      setTimeout(() => {
        resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  };

  const handleReset = () => {
    setSearchInput("");
    setActiveQuery("");
    setExperience("mid");
    setLocation("india");
    setSortBy("default");
  };

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <h1>Explore Salary Transparency</h1>
          <p>Compare verified compensation data before negotiating your next offer.</p>

          <div className="search-band" style={{ marginTop: "20px" }}>
            <form className="home-search" onSubmit={handleSearch}>
              <div className="field">
                <span>💼</span>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Job title (e.g., Java Developer)"
                />
              </div>
              <button type="submit" className="btn btn-primary">Calculate Salary</button>
            </form>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="stats-row" style={{ marginTop: "10px" }}>
          {categoryStats.map((st, i) => (
            <div key={i} className="stat">
              <span className="stat-num">{st.num}</span>
              <span className="stat-label">{st.label}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "end", marginBottom: "24px" }}>
          <label style={{ display: "grid", gap: "6px", flex: 1, minWidth: "175px", fontWeight: 600, fontSize: "0.9rem" }}>
            <span>Experience Level</span>
            <select className="form-select" value={experience} onChange={(e) => setExperience(e.target.value)}>
              {Object.entries(EXP_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: "6px", flex: 1, minWidth: "175px", fontWeight: 600, fontSize: "0.9rem" }}>
            <span>Location</span>
            <select className="form-select" value={location} onChange={(e) => setLocation(e.target.value)}>
              {Object.entries(LOCATIONS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: "6px", flex: 1, minWidth: "175px", fontWeight: 600, fontSize: "0.9rem" }}>
            <span>Sort Salaries</span>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Default Order</option>
              <option value="highest">Highest Salary First</option>
              <option value="lowest">Lowest Salary First</option>
              <option value="title">Job Title A–Z</option>
            </select>
          </label>

          <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>Reset</button>
        </div>

        {activeQuery && (
          <section
            ref={resultPanelRef}
            style={{
              padding: "24px",
              border: "1.5px solid var(--border)",
              background: "var(--card-bg-soft)",
              borderRadius: "16px",
              marginBottom: "24px",
            }}
          >
            {matchingRoles.length === 0 ? (
              <>
                <h3 style={{ marginBottom: "10px" }}>No salary data found for "{activeQuery}"</h3>
                <p>Try searching Java, Python, Data, Design, Software Engineer or Product Manager.</p>
              </>
            ) : (
              (() => {
                const topRole = matchingRoles[0];
                const annual = calcSalary(topRole);
                const topPay = annual * 1.4;
                return (
                  <>
                    <h3 style={{ marginBottom: "8px" }}>{topRole.title}</h3>
                    <p style={{ color: "var(--text-muted)" }}>
                      {LOCATIONS[location].label} • {EXP_LABELS[experience]}
                    </p>
                    <h2 style={{ color: "var(--accent)", margin: "14px 0 8px" }}>{formatLPA(annual)}</h2>
                    <p>Approx. monthly gross equivalent: {formatINR((annual * 100000) / 12)}</p>
                    <p style={{ marginTop: "8px" }}>Illustrative upper benchmark: {formatLPA(topPay)}</p>
                    <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "12px" }}>
                      Demo estimate only. Actual CTC depends on company, skills, location and experience.
                    </p>
                  </>
                );
              })()
            )}
          </section>
        )}

        <div className="salary-table-card">
          <h3 style={{ marginBottom: "16px" }}>Popular Role Benchmarks</h3>
          <table className="salary-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Average Base Pay</th>
                <th>Top Tier Pay</th>
                <th>Market Demand</th>
              </tr>
            </thead>
            <tbody>
              {matchingRoles.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    No matching roles. Try another job title.
                  </td>
                </tr>
              ) : (
                matchingRoles.map((role) => {
                  const base = calcSalary(role);
                  return (
                    <tr key={role.title}>
                      <td><strong>{role.title}</strong></td>
                      <td>{formatLPA(base)}</td>
                      <td>{formatLPA(base * 1.4)}</td>
                      <td>
                        <span style={{ color: "#3E7D5D", fontWeight: 600 }}>
                          {role.demand} (+{role.growth}% demo indicator)
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}