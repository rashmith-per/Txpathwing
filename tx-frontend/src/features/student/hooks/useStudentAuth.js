import { useState, useEffect, useCallback } from "react";
import { studentStorage } from "../services/studentStorage";
import { useAuth } from "../../../shared/authContext.jsx";

export function useStudentAuth() {
  const { logout } = useAuth();
  const [userProfile, setUserProfile] = useState(() => studentStorage.getSession());

  // Reactive listener to auth changes across tabs/windows
  const syncProfile = useCallback(() => {
    setUserProfile(studentStorage.getSession());
  }, []);

  useEffect(() => {
    window.addEventListener("authChanged", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener("authChanged", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, [syncProfile]);

  const handleLogout = useCallback(() => logout("/login"), [logout]);

  return {
    userProfile,
    isLoggedIn: userProfile.isLoggedIn,
    logout: handleLogout,
  };
}
