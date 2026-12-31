import { Navigate } from "react-router-dom";

import { GetQuotForm } from "./lazyPages.js";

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

export function HomeRedirect() {
  return <Navigate to="/" replace />;
}
