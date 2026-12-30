/* eslint-disable react-refresh/only-export-components -- provider and hook belong together */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { apiRequest, refreshSession, setAccessToken, setSessionLostHandler } from "./apiClient.js";
import { clearSession, writeSession } from "./sessionMirror.js";
import { endTabSession, hasTabSession, startTabSession, tabAccount } from "./tabSession.js";

const SIGNED_OUT = { status: "ready", user: null, profile: null, targetDashboard: null };

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ ...SIGNED_OUT, status: "loading" });
  // Bumped by sign-in and sign-out so a slow start-up check can't undo them.
  const version = useRef(0);

  const apply = useCallback((data) => {
    writeSession(data);
    setSession({
      status: "ready",
      user: data.user,
      profile: data.profile,
      targetDashboard: data.target_dashboard,
    });
  }, []);

  // `exitTo` is where a guarded page should send someone who has just signed out.
  const reset = useCallback((exitTo) => {
    setAccessToken(null);
    endTabSession();
    clearSession();
    setSession({ ...SIGNED_OUT, exitTo });
  }, []);

  useEffect(() => {
    setSessionLostHandler(() => reset());
    const startedAt = version.current;
    const isCurrent = () => version.current === startedAt;
    const wasSignedIn = hasTabSession();

    refreshSession()
      .then((restored) => (restored ? apiRequest("/auth/me/") : null))
      .catch(() => null)
      .then((data) => {
        if (!isCurrent()) return;
        if (data) apply(data);
        else if (wasSignedIn) reset();
        // A new tab leaves the stored display details of the signed-in tab alone.
        else setSession(SIGNED_OUT);
      });
  }, [apply, reset]);

  const login = useCallback(
    async ({ email, password, portal, remember = true }) => {
      const data = await apiRequest("/auth/login/", {
        method: "POST",
        body: { email, password, portal, remember },
      });
      version.current += 1;
      setAccessToken(data.access);
      startTabSession(data.user.id);
      apply(data);
      return data;
    },
    [apply],
  );

  // Callers don't navigate: the route guard does, so the two can't race.
  const logout = useCallback(
    async (exitTo = "/") => {
      version.current += 1;
      try {
        await apiRequest("/auth/logout/", { method: "POST", body: { account: tabAccount() } });
      } finally {
        reset(exitTo);
      }
    },
    [reset],
  );

  // Re-reads the account after the person edits their own details, so the name shown stays right.
  const refreshProfile = useCallback(() => apiRequest("/auth/me/").then(apply), [apply]);

  const value = useMemo(
    () => ({ ...session, login, logout, refreshProfile }),
    [session, login, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
