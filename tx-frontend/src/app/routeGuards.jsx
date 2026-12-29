import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import PortalAuthFlow from "../features/auth/components/PortalAuth/PortalAuthFlow";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { toLoginPortal } from "../features/auth/services/authService";
import {
  Home,
  GetQuotForm,
  InstitutionDashboard,
  StudentDashboard,
  AdminDashboard,
  InstructorDashboard,
  HackathonDashboard,
} from "./lazyPages.js";

const INITIAL_VIEW_BY_PORTAL = { institution: "category-selection" };

function LoginPageContent({ portalParam }) {
  const navigate = useNavigate();

  const initialView =
    (Object.hasOwn(INITIAL_VIEW_BY_PORTAL, portalParam) && INITIAL_VIEW_BY_PORTAL[portalParam]) ||
    (portalParam ? "standard-login" : "role-selection");

  return (
    <>
      <Home />

      <PortalAuthFlow
        isOpen={true}
        initialView={initialView}
        initialCategory="organization"
        initialRole={toLoginPortal(portalParam)}
        onClose={() => navigate("/")}
      />
    </>
  );
}

export function LoginPage() {
  const [searchParams] = useSearchParams();

  const portalParam =
    searchParams.get("portal") || searchParams.get("role") || "";

  return (
    <LoginPageContent
      key={portalParam}
      portalParam={portalParam}
    />
  );
}

/** Wraps a dashboard so only its own role can open it. */
const guarded = (role, Page) =>
  function GuardedDashboard() {
    return (
      <ProtectedRoute allowedRole={role}>
        <Page />
      </ProtectedRoute>
    );
  };

export const StudentRoute = guarded("student", StudentDashboard);
export const AdminRoute = guarded("admin", AdminDashboard);
export const InstructorRoute = guarded("instructor", InstructorDashboard);
// Judging data: administrators only.
export const HackathonRoute = guarded("admin", HackathonDashboard);

export const InstitutionDashboardRoute = guarded("institution", InstitutionDashboard);

export function OrganizationDashboardRoute() {
  return <Navigate to="/institution-dashboard" replace />;
}

export function CompanyDashboardRoute() {
  return <Navigate to="/institution-dashboard" replace />;
}

export function GetQuoteFormPage() {
  return (
    <main className="gq">
      <GetQuotForm />
    </main>
  );
}

export function InstitutionSigninRedirect() {
  return <Navigate to="/login?portal=institution" replace />;
}

export function HomeRedirect() {
  return <Navigate to="/" replace />;
}
