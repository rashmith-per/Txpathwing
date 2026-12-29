import { Navigate } from "react-router-dom";

import { useAuth } from "../shared/authContext.jsx";
import { getDashboardRouteForRole, toLoginPortal } from "../features/auth/services/authService";

/**
 * Lets a dashboard render only for the role the server says is signed in.
 * The API enforces the same rules; this keeps people out of screens they can't use.
 */
export default function ProtectedRoute({ allowedRole, children }) {
  const { status, user, exitTo } = useAuth();

  if (status === "loading") {
    return (
      <div className="route-loading" role="status">
        Loading page...
      </div>
    );
  }

  if (!user) return <Navigate to={exitTo ?? `/login?portal=${toLoginPortal(allowedRole)}`} replace />;

  if (user.role !== allowedRole) return <Navigate to={getDashboardRouteForRole(user.role)} replace />;

  return children;
}
