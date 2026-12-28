import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import PortalAuthFlow from "../features/auth/components/PortalAuth/PortalAuthFlow";
import { getActivePortalUser } from "../features/auth/services/portalAuth/portalStorage";
import {
  Home,
  GetQuotForm,
  InstitutionDashboard,
  PortalInstitutionDashboard,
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
        initialCategory="institution"
        initialRole={portalParam || "student"}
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

export function InstitutionDashboardRoute() {
  const userRole = localStorage.getItem("userRole") || "";

  const isInstitutionSession =
    localStorage.getItem("institutionLoggedIn") === "true" ||
    (localStorage.getItem("isLoggedIn") === "true" &&
      (userRole === "institution" ||
        userRole === "institution_admin" ||
        userRole === "organization" ||
        userRole === "company"));

  if (!isInstitutionSession) {
    return <Navigate to="/login?portal=institution" replace />;
  }

  const activePortalUser = getActivePortalUser();

  if (activePortalUser) {
    return <PortalInstitutionDashboard />;
  }

  return <InstitutionDashboard />;
}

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
