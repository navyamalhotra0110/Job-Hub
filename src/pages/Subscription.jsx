import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

const PRICES = { basic: 0, pro: 299, executive: 799 };
const NAMES = { basic: "Basic", pro: "Pro Candidate", executive: "Executive" };

export default function Subscription() {
  const { currentUser, showToast } = useAuth();
  const navigate = useNavigate();

  const [billing, setBilling] = useState("monthly");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);

  const [allSubscriptions, setAllSubscriptions] = useLocalStorage(
    "jobhub_demo_subscriptions_v1",
    {}
  );

  const accountKey = currentUser ? String(currentUser.id || currentUser.email) : "";
  const accountData = allSubscriptions[accountKey] || { payments: [], subscription: null };

  const activeSubscription =
    accountData.subscription?.status === "active" &&
    new Date(accountData.subscription.expiresAt).getTime() > Date.now()
      ? accountData.subscription
      : null;

  useEffect(() => {
    if (!selectedPlan) return;
    const onEsc = (e) => {
      if (e.key === "Escape" && !processing) {
        setSelectedPlan(null);
        setUpiId("");
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [selectedPlan, processing]);

  const getPrice = (plan) =>
    billing === "yearly" ? Math.round(PRICES[plan] * 12 * 0.8) : PRICES[plan];

  const formatMoney = (amt) => "₹" + amt.toLocaleString("en-IN");
  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const handlePlanSelect = (plan) => {
    if (plan === "basic") {
      if (!currentUser) {
        navigate("/signup");
      } else {
        showToast("Cancel your paid demo plan to return to Basic.", true);
      }
      return;
    }

    if (!currentUser) {
      showToast("Please log in before selecting a subscription.", true);
      navigate("/login");
      return;
    }

    setSelectedPlan(plan);
  };

  const handleCancelPlan = () => {
    if (!window.confirm("Cancel your demo subscription now?")) return;
    setAllSubscriptions((prev) => ({
      ...prev,
      [accountKey]: {
        ...accountData,
        subscription: { ...accountData.subscription, status: "cancelled" },
      },
    }));
    showToast("Demo subscription cancelled.");
  };

  const handleSimulatePayment = async (e) => {
    e.preventDefault();
    if (processing || !currentUser || !selectedPlan) return;

    const trimmedUpi = upiId.trim();
    if (trimmedUpi && !/^[\w.-]{2,}@[\w.-]{2,}$/.test(trimmedUpi)) {
      showToast("Enter a valid-looking demo UPI ID or leave it blank.", true);
      return;
    }

    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const now = new Date();
    const expiry = new Date(now);
    if (billing === "yearly") expiry.setFullYear(expiry.getFullYear() + 1);
    else expiry.setMonth(expiry.getMonth() + 1);

    const amount = getPrice(selectedPlan);
    const paymentRecord = {
      id: "DEMO-" + Date.now(),
      plan: selectedPlan,
      billing,
      amount,
      paidAt: now.toISOString(),
      status: "simulated",
    };

    setAllSubscriptions((prev) => ({
      ...prev,
      [accountKey]: {
        payments: [...(accountData.payments || []), paymentRecord],
        subscription: {
          plan: selectedPlan,
          billing,
          status: "active",
          startedAt: now.toISOString(),
          expiresAt: expiry.toISOString(),
        },
      },
    }));

    setProcessing(false);
    setSelectedPlan(null);
    setUpiId("");
    showToast(`${NAMES[paymentRecord.plan]} activated! (Demo payment simulated)`);
  };

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <h1>Invest in Your Career Growth</h1>
          <p>Choose the right plan to accelerate your career. Transparent pricing in Indian Rupees.</p>
        </div>
      </header>

      <main className="container" style={{ padding: "20px 0 70px" }}>
        <section className="billing-controls">
          <span>Choose Billing:</span>
          <button
            type="button"
            className={`billing-option ${billing === "monthly" ? "selected" : ""}`}
            onClick={() => setBilling("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={`billing-option ${billing === "yearly" ? "selected" : ""}`}
            onClick={() => setBilling("yearly")}
          >
            Yearly (Save 20%)
          </button>
        </section>

        <section className="subscription-status">
          {!currentUser ? (
            <>
              <strong>Guest Account</strong>
              <p style={{ color: "var(--text-muted)", marginTop: "6px" }}>
                Log in to activate a demo subscription.
              </p>
            </>
          ) : (
            <>
              <strong>Current Plan: {activeSubscription ? NAMES[activeSubscription.plan] : "Basic"}</strong>
              <p style={{ color: "var(--text-muted)", margin: "6px 0 12px" }}>
                {activeSubscription
                  ? `Demo plan active until ${formatDate(activeSubscription.expiresAt)} (${activeSubscription.billing}).`
                  : "No active paid demo subscription."}
              </p>
              {activeSubscription && (
                <button type="button" className="btn btn-outline btn-sm" onClick={handleCancelPlan}>
                  Cancel Demo Plan
                </button>
              )}
            </>
          )}
        </section>

        <div className="pricing-grid">
          {/* Basic */}
          <div className="pricing-card">
            <span className="plan-badge">Free Tier</span>
            <h3>Basic</h3>
            <div className="plan-price">
              <span className="amount">{formatMoney(getPrice("basic"))}</span>
              <span className="period">{billing === "yearly" ? "/ year" : "/ month"}</span>
            </div>
            <p className="plan-desc">Essential tools for casual job seekers searching open roles.</p>
            <ul className="plan-features">
              <li>✔ Apply to up to 10 jobs/month</li>
              <li>✔ Basic salary insights</li>
              <li>✔ Access public company reviews</li>
              <li className="disabled">✖ AI Resume Match Score</li>
              <li className="disabled">✖ Direct Recruiter Messaging</li>
            </ul>
            <button
              type="button"
              className="btn btn-outline btn-block"
              disabled={!activeSubscription}
              onClick={() => handlePlanSelect("basic")}
            >
              {!activeSubscription ? "Current Plan" : "Choose Basic"}
            </button>
          </div>

          {/* Pro */}
          <div className="pricing-card featured">
            <span className="plan-badge featured-badge">Most Popular</span>
            <h3>Pro Candidate</h3>
            <div className="plan-price">
              <span className="amount">{formatMoney(getPrice("pro"))}</span>
              <span className="period">{billing === "yearly" ? "/ year" : "/ month"}</span>
            </div>
            <p className="plan-desc">Accelerate your job search with advanced career tools and featured applications.</p>
            <ul className="plan-features">
              <li>✔ Unlimited job applications</li>
              <li>✔ Priority badge on recruiter feeds</li>
              <li>✔ AI Resume Optimization (planned)</li>
              <li>✔ Full salary benchmarks</li>
              <li className="disabled">✖ Dedicated Career Coach</li>
            </ul>
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={activeSubscription?.plan === "pro"}
              onClick={() => handlePlanSelect("pro")}
            >
              {activeSubscription?.plan === "pro" ? "Current Plan" : "Upgrade to Pro"}
            </button>
          </div>

          {/* Executive */}
          <div className="pricing-card">
            <span className="plan-badge">Accelerated</span>
            <h3>Executive</h3>
            <div className="plan-price">
              <span className="amount">{formatMoney(getPrice("executive"))}</span>
              <span className="period">{billing === "yearly" ? "/ year" : "/ month"}</span>
            </div>
            <p className="plan-desc">Advanced career support for senior roles and career transitions.</p>
            <ul className="plan-features">
              <li>✔ Everything in Pro Candidate</li>
              <li>✔ Recruiter messaging (planned)</li>
              <li>✔ Monthly Resume Audit (planned)</li>
              <li>✔ Access to ₹30 LPA+ role listings</li>
              <li>✔ Career Strategy Tools (planned)</li>
            </ul>
            <button
              type="button"
              className="btn btn-outline btn-block"
              disabled={activeSubscription?.plan === "executive"}
              onClick={() => handlePlanSelect("executive")}
            >
              {activeSubscription?.plan === "executive" ? "Current Plan" : "Get Executive"}
            </button>
          </div>
        </div>

        <section className="history-section">
          <h3 style={{ marginBottom: "12px" }}>My Demo Payment History</h3>
          {!currentUser ? (
            <p>Log in to view demo payment history.</p>
          ) : !accountData.payments?.length ? (
            <p>No demo payments yet.</p>
          ) : (
            [...accountData.payments].reverse().map((p) => (
              <div key={p.id} className="history-row">
                <span>
                  {NAMES[p.plan]} · {p.billing} · {formatDate(p.paidAt)}
                </span>
                <strong>{formatMoney(p.amount)} · DEMO</strong>
              </div>
            ))
          )}
        </section>
      </main>

      {selectedPlan && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && !processing && setSelectedPlan(null)}
        >
          <div className="modal-dialog" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3>Demo Checkout</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => !processing && setSelectedPlan(null)}
              >
                ×
              </button>
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "16px" }}>
              This is a demonstration. Payments are not automatically verified.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "14px",
                background: "var(--accent-soft)",
                borderRadius: "10px",
              }}
            >
              <strong>
                {NAMES[selectedPlan]} · {billing === "yearly" ? "Yearly" : "Monthly"}
              </strong>
              <strong>{formatMoney(getPrice(selectedPlan))}</strong>
            </div>

            <div className="demo-qr">
              <img src="/images/payment.png" alt="UPI payment QR code" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>

            <form onSubmit={handleSimulatePayment}>
              <div className="form-group">
                <label className="form-label">Demo UPI ID (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="example@upi"
                  maxLength={80}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={processing}>
                {processing ? "Processing..." : "Simulate Payment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}