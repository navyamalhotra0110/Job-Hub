import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProfileModal from "./ProfileModal";
import Toast from "./Toast";

export default function Layout() {
  const { isDark } = useTheme();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  return (
    <div className={`page-wrapper ${isDark ? "dark" : ""}`}>
      <Navbar onOpenProfile={() => setProfileModalOpen(true)} />
      <div style={{ flex: 1 }}>
        <Outlet context={{ openProfileModal: () => setProfileModalOpen(true) }} />
      </div>
      <Footer />
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
      <Toast />
    </div>
  );
}