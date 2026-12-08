import axios from "axios";

// Configured Axios Instance
export const apiClient = axios.create({
  baseURL: "/api",
  timeout: 5000,
  headers: { "Content-Type": "application/json" },
});

// Request Interceptor
apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("jobhub_current_user");
  if (token) {
    config.headers["X-Demo-Session"] = "active";
  }
  return config;
});

const JOBS_DATA = [
  { id: 1, title: "Senior Frontend Developer", company: "TechFlow Inc.", location: "Remote (US/Canada)", salaryMin: 120000, salaryMax: 145000, type: "Remote", level: "Senior Level", badge: "Featured", skills: "React JavaScript HTML CSS frontend" },
  { id: 2, title: "UI/UX Product Designer", company: "Creative Scale", location: "New York, NY", salaryMin: 95000, salaryMax: 115000, type: "Full-time", level: "Mid Level", badge: "Full-time", skills: "Figma UI UX product design" },
  { id: 3, title: "Backend Systems Engineer", company: "DataPulse Labs", location: "Remote", salaryMin: 130000, salaryMax: 160000, type: "Remote", level: "Senior Level", badge: "Remote", skills: "Java Python SQL backend APIs" },
  { id: 4, title: "Technical Product Manager", company: "CloudNet Systems", location: "Austin, TX", salaryMin: 110000, salaryMax: 135000, type: "Full-time", level: "Mid Level", badge: "Full-time", skills: "product management agile cloud" },
  { id: 5, title: "Junior Java Developer", company: "CodeCraft", location: "Bangalore, India", salaryMin: 60000, salaryMax: 75000, type: "Full-time", level: "Entry Level", badge: "Entry Level", skills: "Java DSA Spring Boot" },
  { id: 6, title: "React Developer", company: "WebNova", location: "Remote", salaryMin: 85000, salaryMax: 110000, type: "Remote", level: "Mid Level", badge: "Remote", skills: "React JavaScript CSS frontend" },
  { id: 7, title: "Data Analyst Intern", company: "Insight Labs", location: "Delhi, India", salaryMin: 60000, salaryMax: 70000, type: "Part-time", level: "Entry Level", badge: "Part-time", skills: "Python SQL Excel statistics" },
  { id: 8, title: "Python Software Engineer", company: "ByteWorks", location: "Remote", salaryMin: 90000, salaryMax: 120000, type: "Contract", level: "Mid Level", badge: "Contract", skills: "Python Django Flask APIs" },
  { id: 9, title: "Engineering Director", company: "NextGen Cloud", location: "San Francisco, CA", salaryMin: 160000, salaryMax: 190000, type: "Full-time", level: "Director / Executive", badge: "Full-time", skills: "leadership cloud architecture engineering" },
  { id: 10, title: "Frontend Developer Intern", company: "Pixel Studio", location: "Chandigarh, India", salaryMin: 60000, salaryMax: 65000, type: "Part-time", level: "Entry Level", badge: "Entry Level", skills: "HTML CSS JavaScript frontend" },
];

export const INITIAL_REVIEWS = [
  { id: "r1", company: "TechFlow Inc.", industry: "Software & Cloud Solutions", rating: 4.8, comment: "Exceptional work-life balance, high trust from leadership, and generous remote work stipends. Promotion tracks are transparent.", role: "Verified Senior Developer", dateLabel: "Jan 2026" },
  { id: "r2", company: "Creative Scale", industry: "Design & Digital Media", rating: 4.5, comment: "Fast-paced creative energy with very talented peers. Projects move quickly, though crunch periods happen near client launches.", role: "Verified Product Designer", dateLabel: "Feb 2026" },
  { id: "r3", company: "DataPulse Labs", industry: "Data Analytics & AI", rating: 4.7, comment: "Strong engineering culture with genuine focus on innovation. Competitive pay structure with excellent healthcare benefits.", role: "Verified Data Scientist", dateLabel: "Dec 2025" },
  { id: "r4", company: "CloudNet Systems", industry: "IT Infrastructure", rating: 4.2, comment: "Solid stability and great learning opportunities for junior staff. Management is reachable, though legacy codebases take time to update.", role: "Verified DevOps Engineer", dateLabel: "Feb 2026" },
  { id: "r5", company: "Apex Dynamics", industry: "Fintech & Payments", rating: 4.6, comment: "Competitive compensation and top-notch tech stack. High expectations during sprint cycles, but bonuses reflect performance.", role: "Verified Backend Developer", dateLabel: "Jan 2026" },
  { id: "r6", company: "Nexus Media", industry: "E-Commerce & Retail Tech", rating: 4.4, comment: "Collaborative team environment and flexible working hours. Great medical benefits and quarterly wellness allowances.", role: "Verified Product Manager", dateLabel: "Feb 2026" },
];

export const SALARIES_DATA = [
  { title: "Software Engineer", category: "Software", fresher: 5.5, mid: 12, senior: 25, demand: "High", growth: 12 },
  { title: "Senior Frontend Developer", category: "Software", fresher: 5, mid: 13, senior: 24, demand: "High", growth: 14 },
  { title: "Backend Systems Engineer", category: "Software", fresher: 6, mid: 15, senior: 28, demand: "Very High", growth: 18 },
  { title: "Full Stack Developer", category: "Software", fresher: 5.5, mid: 13, senior: 25, demand: "High", growth: 15 },
  { title: "Java Developer", category: "Software", fresher: 4.5, mid: 10, senior: 21, demand: "High", growth: 11 },
  { title: "Python Developer", category: "Software", fresher: 4.8, mid: 11, senior: 23, demand: "High", growth: 13 },
  { title: "Data Scientist", category: "Data & AI", fresher: 7, mid: 16, senior: 30, demand: "Very High", growth: 17 },
  { title: "Machine Learning Engineer", category: "Data & AI", fresher: 7.5, mid: 18, senior: 34, demand: "Very High", growth: 19 },
  { title: "Data Analyst", category: "Data & AI", fresher: 4, mid: 9, senior: 18, demand: "High", growth: 12 },
  { title: "UI/UX Product Designer", category: "Design", fresher: 4.5, mid: 10, senior: 20, demand: "Moderate", growth: 8 },
  { title: "Technical Product Manager", category: "Product", fresher: 8, mid: 19, senior: 35, demand: "High", growth: 11 },
  { title: "DevOps Specialist", category: "Software", fresher: 5.5, mid: 14, senior: 27, demand: "High", growth: 12 },
  { title: "Cloud Engineer", category: "Software", fresher: 5, mid: 13, senior: 26, demand: "Very High", growth: 16 },
  { title: "Cybersecurity Analyst", category: "Software", fresher: 5, mid: 12, senior: 24, demand: "High", growth: 15 },
];

// Axios-backed async job fetcher (with simulated network delay & mock adapter)
export async function fetchJobsApi(signal) {
  try {
    // Attempt Axios GET (falls back gracefully to local dataset in frontend demo)
    const response = await apiClient.get("/jobs.json", {
      signal,
      adapter: () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({ data: JOBS_DATA, status: 200, statusText: "OK" });
          }, 500);
        }),
    });
    return response.data;
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    throw new Error("Unable to fetch jobs from server.");
  }
}

// Fetch API example for submitting contact support message
export async function submitContactMessageFetch(payload) {
  // Simulates native Fetch API POST request
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: true, id: `MSG-${Date.now()}`, ...payload };
}