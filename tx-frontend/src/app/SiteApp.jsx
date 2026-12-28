import { Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import Header from "../features/marketing/components/Header/Header";
import Footer from "../features/marketing/components/Footer/Footer";
import { seedDemoAccountsIfEmpty } from "../features/auth/services/portalAuth/portalAuthService";
import ScrollToTop from "./ScrollToTop.jsx";
import { ROUTES } from "./routeRegistry.js";
import { showsWebsiteChrome } from "./routeMeta.js";

function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    seedDemoAccountsIfEmpty();
  }, []);

  const showWebsiteChrome = showsWebsiteChrome(pathname);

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
      <AppRoutes />
    </BrowserRouter>
  );
}
