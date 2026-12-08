import { useState, useEffect } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import LoadingScreen from "./components/LoadingScreen";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import FindJobs from "./pages/FindJobs";
import CompanyReviews from "./pages/CompanyReviews";
import SalaryGuide from "./pages/SalaryGuide";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Subscription from "./pages/Subscription";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <HashRouter>
      <ThemeProvider>
        <AuthProvider>
          {isLoading ? (
            <LoadingScreen />
          ) : (
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/jobs" element={<FindJobs />} />
                <Route path="/find-jobs" element={<FindJobs />} />
                <Route path="/companies" element={<CompanyReviews />} />
                <Route path="/company-reviews" element={<CompanyReviews />} />
                <Route path="/salaries" element={<SalaryGuide />} />
                <Route path="/salary-guide" element={<SalaryGuide />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/subscription" element={<Subscription />} />
              </Route>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Routes>
          )}
        </AuthProvider>
      </ThemeProvider>
    </HashRouter>
  );
}