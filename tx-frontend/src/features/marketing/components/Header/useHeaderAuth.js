import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { readCartCount } from "./navLinks";
import { useAuth } from "../../../../shared/authContext.jsx";

const DESTINATIONS = {
  admin: { path: "/admin-dashboard", label: "Admin Console" },
  institution: { path: "/institution-dashboard", label: "Institution Portal" },
  organization: { path: "/organization-dashboard", label: "Organization Portal" },
  company: { path: "/company-dashboard", label: "Company Portal" },
  instructor: { path: "/instructor-dashboard", label: "Instructor Portal" },
};

export function useHeaderAuth() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(readCartCount);
  const { user, profile } = useAuth();

  const isLoggedIn = Boolean(user);
  // Institution accounts are labelled by category: institution, organization or company.
  const userRole = (user?.role === "institution" ? profile?.category : user?.role) ?? "";
  const isInstitutionLoggedIn = userRole === "institution";

  const getDashboardDestination = () => DESTINATIONS[userRole]?.path ?? "/dashboard";
  const getDashboardText = () => DESTINATIONS[userRole]?.label ?? "Dashboard";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    const updateCartCount = () => setCartCount(readCartCount());
    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("storage", updateCartCount);
    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, [location.pathname]);

  return {
    location,
    scrolled,
    cartCount,
    isInstitutionLoggedIn,
    isLoggedIn,
    getDashboardDestination,
    getDashboardText,
  };
}
