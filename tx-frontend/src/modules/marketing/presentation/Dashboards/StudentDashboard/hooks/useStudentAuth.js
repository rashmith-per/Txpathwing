import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { studentStorage } from "../services/studentStorage";
import { useAuth } from "../../../../services/authContext";

export function useStudentAuth() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [userProfile, setUserProfile] = useState(() => studentStorage.getSession());

  const buildProfile = useCallback(() => {
    if (user) {
      const name = user.full_name || user.email?.split("@")[0] || "Student Learner";
      const initials =
        name
          .split(" ")
          .filter(Boolean)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "SL";
      return {
        isLoggedIn: true,
        isExplicitlyLoggedIn: true,
        email: user.email || "",
        name,
        phone: user.phone || "",
        isAdmin: user.role === "admin",
        initials,
      };
    }
    return studentStorage.getSession();
  }, [user]);

  useEffect(() => {
    setUserProfile(buildProfile());
  }, [buildProfile]);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  return {
    userProfile,
    isLoggedIn: isAuthenticated,
    logout: handleLogout,
  };
}
