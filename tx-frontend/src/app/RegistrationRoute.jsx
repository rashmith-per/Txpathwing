import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import Login from "../features/auth/components/Login/Login";
import { useAuth } from "../shared/authContext.jsx";
import { getDashboardRouteForRole } from "../features/auth/services/authService";
import { RegistrationForm } from "./lazyPages.js";
import "./RegistrationRoute.css";

/** Hackathon sign-up: students only, so visitors are asked to create an account first. */
export default function RegistrationRoute() {
  const { status, user } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState("");

  if (status === "loading") {
    return (
      <div className="route-loading" role="status">
        Loading page...
      </div>
    );
  }

  if (user && user.role !== "student") return <Navigate to={getDashboardRouteForRole(user.role)} replace />;

  if (user) {
    return (
      <>
        <div className="registration-bar">
          <button type="button" onClick={() => navigate("/student/events")}>
            \u2190 Back to dashboard
          </button>
        </div>
        <RegistrationForm />
      </>
    );
  }

  return (
    <main className="registration-gate">
      <h1>Create a student account to register</h1>
      <p>Hackathon registration is open to students with a TX Pathwing account.</p>
      <div className="registration-actions">
        <button type="button" onClick={() => setView("signup")}>Create account</button>
        <button type="button" className="secondary" onClick={() => setView("login")}>Sign in</button>
      </div>
      {view && (
        <Login initialView={view} selectedRole="student" redirectTo="/registration" onClose={() => setView("")} />
      )}
    </main>
  );
}
