import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  hydrateSession,
  loginUser,
  logoutUser,
  registerUser,
} from "./authService.js";
import {
  clearAuthenticatedSession,
  setAuthenticatedSession,
} from "./authSession.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [targetDashboard, setTargetDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncSession = useCallback(async () => {
    setLoading(true);
    try {
      const result = await hydrateSession();
      if (result.success && result.user) {
        setUser(result.user);
        setTargetDashboard(result.targetDashboard);
        setAuthenticatedSession(result.user);
      } else {
        setUser(null);
        setTargetDashboard(null);
        clearAuthenticatedSession();
      }
    } catch {
      setUser(null);
      setTargetDashboard(null);
      clearAuthenticatedSession();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncSession();
  }, [syncSession]);

  const login = useCallback(async ({ email, password, portalRole = null }) => {
    const result = await loginUser({ email, password, portalRole });
    if (result.success && result.user) {
      setUser(result.user);
      setTargetDashboard(result.targetDashboard);
      setAuthenticatedSession(result.user);
    }
    return result;
  }, []);

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setTargetDashboard(null);
    clearAuthenticatedSession();
  }, []);

  const value = {
    user,
    targetDashboard,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    refreshSession: syncSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
