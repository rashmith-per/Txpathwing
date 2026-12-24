import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../services/authContext";
import { normalizeRole, getDashboardRouteForRole } from "../services/authService";

/**
 * Route Guard Component
 * Enforces authentication and role-based access control using the verified
 * Django backend session (AuthContext -> /api/v1/auth/me/).
 */
export default function ProtectedRoute({ allowedRole, children }) {
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="route-loading" role="status">
        Checking session...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={`/login?portal=${encodeURIComponent(allowedRole)}&redirect=${encodeURIComponent(
          location.pathname
        )}`}
        replace
      />
    );
  }

  const normalizedUserRole = normalizeRole(user.role);
  const normalizedAllowedRole = normalizeRole(allowedRole);

  if (normalizedUserRole !== normalizedAllowedRole) {
    return <Navigate to={getDashboardRouteForRole(normalizedUserRole)} replace />;
  }

  return children;
}
