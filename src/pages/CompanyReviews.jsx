import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { INITIAL_REVIEWS } from "../services/api";
import { generateRandomId } from "../utils/crypto";

export default function CompanyReviews() {
  const { currentUser, showToast } = useAuth();
  const navigate = useNavigate();

  const [userReviews, setUserReviews] = useLocalStorage("jobhub_company_reviews", []);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form State
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!modalOpen) return;
    const onEsc = (e) => e.key === "Escape" && setModalOpen(false);
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [modalOpen]);

  const displayedReviews = useMemo(() => {
    const combined = [
      ...INITIAL_REVIEWS,
      ...userReviews.map((r) => ({
        ...r,
        dateLabel:
          new Date(r.createdAt).toLocaleDateString("en-IN", {
            month: "short",
            year: "numeric",
          }) + " • Community review",
      })),
    ];

    const q = appliedSearch.trim().toLowerCase();
    const filtered = q
      ? combined.filter(
          (item) =>
            item.company.toLowerCase().includes(q) ||
            item.industry.toLowerCase().includes(q)
        )
      : combined;

    if (sortOrder === "highest") {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    if (sortOrder === "lowest") {
      return [...filtered].sort((a, b) => a.rating - b.rating);
    }
    return filtered;
  }, [userReviews, appliedSearch, sortOrder]);

  const handleOpenModal = () => {
    if (!currentUser) {
      showToast("Please log in to write a review.", true);
      navigate("/login");
      return;
    }
    setModalOpen(true);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const numRating = Number(rating);
    if (
      !company.trim() ||
      !industry.trim() ||
      !role.trim() ||
      !Number.isInteger(numRating) ||
      numRating < 1 ||
      numRating > 5 ||
      comment.trim().length < 20
    ) {
      showToast("Fill all fields and write at least 20 characters.", true);
      return;
    }

    setUserReviews((prev) => [
      ...prev,
      {
        id: generateRandomId(),
        userId: currentUser.id,
        company: company.trim(),
        industry: industry.trim(),
        role: role.trim(),
        rating: numRating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      },
    ]);

    setCompany("");
    setIndustry("");
    setRole("");
    setRating("");
    setComment("");
    setAppliedSearch("");
    setSearchInput("");
    setSortOrder("default");
    setModalOpen(false);
    showToast("Review submitted successfully!");
  };

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <h1>Authentic Employer Reviews</h1>
          <p>Unfiltered insights on work culture, compensation, leadership, and balance.</p>

          <div className="search-band" style={{ marginTop: "20px" }}>
            <form
              className="home-search"
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(searchInput);
              }}
            >
              <div className="field">
                <span>🏢</span>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Company name or industry"
                />
              </div>
              <button type="submit" className="btn btn-primary">Search Reviews</button>
            </form>
          </div>
        </div>
      </header>

      <main className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "10px",
          }}
        >
          <p style={{ fontWeight: 600, color: "var(--text-muted)" }}>
            {displayedReviews.length} review{displayedReviews.length === 1 ? "" : "s"} found
          </p>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <select
              className="form-select"
              style={{ width: "auto" }}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="default">Default Order</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchInput("");
                setAppliedSearch("");
                setSortOrder("default");
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="review-grid">
          {displayedReviews.map((rev) => (
            <div key={rev.id} className="review-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                <div>
                  <h3 style={{ marginBottom: "2px" }}>{rev.company}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{rev.industry}</p>
                </div>
                <span
                  style={{
                    fontWeight: 700,
                    color: "#D97706",
                    background: "rgba(217, 119, 6, 0.1)",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    fontSize: "0.85rem",
                  }}
                >
                  ★ {rev.rating.toFixed(1)}
                </span>
              </div>
              <p style={{ marginBottom: "16px" }}>"{rev.comment}"</p>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", borderTop: "1px solid var(--border)", paddingTop: "10px" }}>
                {rev.role} • {rev.dateLabel}
              </div>
            </div>
          ))}
        </div>

        {displayedReviews.length === 0 && (
          <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "24px" }}>
            No reviews found. Try another company or industry.
          </p>
        )}

        <div className="about-text-card" style={{ textAlign: "center", marginBottom: "60px" }}>
          <h3>Are you a current or former employee?</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", margin: "8px 0 20px" }}>
            Help fellow job seekers make better career decisions by leaving an anonymous review.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleOpenModal}>
            Write a Review
          </button>
        </div>
      </main>

      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <section className="modal-dialog" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>Write a Company Review</h2>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "18px" }}>
              Share your experience. Your name and email will not be shown publicly.
            </p>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input className="form-input" value={company} onChange={(e) => setCompany(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Industry</label>
                <input className="form-input" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Software & Technology" required />
              </div>
              <div className="form-group">
                <label className="form-label">Your Job Role</label>
                <input className="form-input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Software Developer" required />
              </div>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <select className="form-select" value={rating} onChange={(e) => setRating(e.target.value)} required>
                  <option value="">Select rating</option>
                  <option value="5">★★★★★ - 5 Stars</option>
                  <option value="4">★★★★☆ - 4 Stars</option>
                  <option value="3">★★★☆☆ - 3 Stars</option>
                  <option value="2">★★☆☆☆ - 2 Stars</option>
                  <option value="1">★☆☆☆☆ - 1 Star</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Review</label>
                <textarea className="form-textarea" value={comment} onChange={(e) => setComment(e.target.value)} minLength={20} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block">Submit Review</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}