import { useState } from "react";
import { Navigate } from "react-router-dom";

import Login from "../features/auth/components/Login/Login";
import { useAuth } from "../shared/authContext.jsx";
import { getDashboardRouteForRole } from "../features/auth/services/authService";
import "./RegistrationRoute.css";

/** Event sign-ups are for students, so visitors are asked to create an account first. */
export default function StudentOnly({ message, redirectTo, children }) {
  const { status, user } = useAuth();
  const [view, setView] = useState("");

  if (status === "loading") {
    return (
      <div className="route-loading" role="status">
        Loading page...
      </div>
    );
  }

  if (user && user.role !== "student") return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
  if (user) return children;

  return (
    <main className="registration-gate">
      <h1>Create a student account to register</h1>
      <p>{message}</p>
      <div className="registration-actions">
        <button type="button" onClick={() => setView("signup")}>Create account</button>
        <button type="button" className="secondary" onClick={() => setView("login")}>Sign in</button>
      </div>
      {view && (
        <Login initialView={view} selectedRole="student" redirectTo={redirectTo} onClose={() => setView("")} />
      )}
    </main>
  );
}
