import { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import Header from "../features/marketing/components/Header/Header";
import Footer from "../features/marketing/components/Footer/Footer";
import { AuthProvider, useAuth } from "../shared/authContext.jsx";
import { signedInPath } from "./signedInHome.js";
import { hasTabSession } from "../shared/tabSession.js";
import ScrollToTop from "./ScrollToTop.jsx";
import { ROUTES } from "./routeRegistry.js";
import { showsWebsiteChrome } from "./routeMeta.js";

function AppRoutes() {
  const { pathname } = useLocation();

  const { status, user, targetDashboard } = useAuth();
  // Signed in, the event sign-up forms are part of the portal rather than the website.
  const inPortalForm = /^\/(registration$|event-registration\/|internship-application\/)/i.test(pathname) && (user || hasTabSession());
  const showWebsiteChrome = showsWebsiteChrome(pathname) && !inPortalForm;

  // Once signed in, the public website is never shown: not even while the session is restored.
  if (showWebsiteChrome && status === "loading" && hasTabSession()) return null;
  if (showWebsiteChrome && user && targetDashboard) {
    return <Navigate to={signedInPath(user, targetDashboard, pathname)} replace />;
  }

  return (
    <>
      <ScrollToTop />

      {showWebsiteChrome && <Header />}

      <Suspense
        fallback={
          <div className="route-loading" role="status">
            Loading page...
          </div>
        }
      >
        <Routes>
          {ROUTES.map(([path, Page]) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
        </Routes>
      </Suspense>

      {showWebsiteChrome && <Footer />}
    </>
  );
}

export default function SiteApp() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
