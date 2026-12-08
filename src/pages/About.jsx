export default function About() {
  return (
    <>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Our Mission</span>
          <h1>Built Exclusively for Job Seekers</h1>
          <p>
            JobHub was created with one single focus: empowering job seekers to discover fulfilling career opportunities without the noise.
          </p>
        </div>
      </header>

      <section style={{ padding: "10px 0 30px", textAlign: "center" }}>
        <div className="container">
          <div className="stats-row">
            <div className="stat">
              <span className="stat-num">500k+</span>
              <span className="stat-label">Active Job Postings</span>
            </div>
            <div className="stat">
              <span className="stat-num">1.2M</span>
              <span className="stat-label">Job Finders Helped</span>
            </div>
            <div className="stat">
              <span className="stat-num">98%</span>
              <span className="stat-label">Free Forever Tools</span>
            </div>
            <div className="stat">
              <span className="stat-num">4.9★</span>
              <span className="stat-label">Candidate Satisfaction</span>
            </div>
          </div>

          <p style={{ maxWidth: "760px", margin: "0 auto", fontSize: "1.05rem", color: "var(--text-muted)" }}>
            Finding a job shouldn't feel like a full-time job. At JobHub, we provide candidate-first features such as real salary transparency, verified employer reviews, direct application tracking, and automated career insights.
          </p>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="values-grid">
            <div className="card value-card">
              <h3 style={{ marginBottom: "10px" }}>Candidate Priority</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                Every search feature and algorithm is tailored to show job seekers relevant roles fast.
              </p>
            </div>
            <div className="card value-card">
              <h3 style={{ marginBottom: "10px" }}>Salary Transparency</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                Upfront pay transparency helps job finders make informed choices before applying.
              </p>
            </div>
            <div className="card value-card">
              <h3 style={{ marginBottom: "10px" }}>Data Privacy</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                Your resume and application history remain protected and accessible only to employers you choose.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}