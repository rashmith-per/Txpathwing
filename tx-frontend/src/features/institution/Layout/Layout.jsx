
import {
  Check,
  Menu,
  Search,
} from "lucide-react";

import Sidebar from "../Sidebar.jsx";
import "./Layout.css";

export default function Layout({
  activeNav,
  breadcrumb,
  search,
  onSearchChange,
  darkMode,
  mobileNavOpen,
  onOpenMobileNav,
  onCloseMobileNav,
  onNavigate,
  onLogout,
  message,
  children,
}) {
  return (
    <div
      className={`institution-app${
        darkMode ? " institution-app-dark" : ""
      }`}
    >
      <div className="institution-shell">

        {/* Sidebar */}
        <Sidebar
          activeNav={activeNav}
          onNavigate={onNavigate}
          open={mobileNavOpen}
          onClose={onCloseMobileNav}
          onLogout={onLogout}
        />

        {/* Main Content */}
        <main className="institution-main">

          {/* Header */}
          <header className="console-header">
            <button
              className="icon-button mobile-menu"
              type="button"
              onClick={onOpenMobileNav}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumbs">
              <span>Pathwing</span>
              <span>/</span>
              <span>Organization</span>
              <span>/</span>
              <strong>{breadcrumb}</strong>
            </div>

            <div className="header-actions">

              {/* Search */}
              <label className="search-box">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) =>
                    onSearchChange(event.target.value)
                  }
                  placeholder={`Search ${activeNav.toLowerCase()}...`}
                  aria-label={`Search ${activeNav}`}
                />
              </label>

            </div>
          </header>

          {/* Dashboard Pages */}
          <section className="dashboard-content">
            {children}
          </section>

        </main>
      </div>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <button
          className="mobile-scrim"
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobileNav}
        />
      )}

      {/* Status Toast */}
      {message && (
        <div className="status-toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
    </div>
  );
}
