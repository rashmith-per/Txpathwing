import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { readCartCount } from "./navLinks";
import { useAuth } from "../../../services/authContext";
import { getDashboardRouteForRole, normalizeRole } from "../../../services/authSession";

export function useHeaderAuth() {
  const location = useLocation();
  const { user, isAuthenticated, targetDashboard } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(readCartCount);

  const userRole = user ? normalizeRole(user.role) : "";
  const isInstitutionLoggedIn = isAuthenticated && userRole === "institution";

  const getDashboardDestination = () => {
    if (targetDashboard) return targetDashboard;
    return getDashboardRouteForRole(userRole);
  };

  const getDashboardText = () => {
    if (userRole === "admin") return "Admin Console";
    if (userRole === "institution") return "Institution Portal";
    if (userRole === "instructor") return "Instructor Portal";
    return "Dashboard";
  };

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
    isLoggedIn: isAuthenticated,
    getDashboardDestination,
    getDashboardText,
  };
}
