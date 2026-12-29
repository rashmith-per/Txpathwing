import React, { useEffect, useMemo } from "react";
import { CheckCircle2, X } from "lucide-react";
import "./styles.css";

import { navConfig, pageDescriptions } from "./adminNavConfig";
import { AdminTopbar } from "./components/AdminTopbar";
import { AdminPageRouter } from "./components/AdminPageRouter";
import { Sidebar } from "./common/Sidebar";
import { useAdminDashboardState } from "./hooks/useAdminDashboardState";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/authContext.jsx";

function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const state = useAdminDashboardState();

  const {
    page, setPage,
    mobileNav, setMobileNav,
    sidebarCollapsed, setSidebarCollapsed,
    notice, setNotice,
    instructors,
    approvalsCount,
    selectedCourse, setSelectedCourse
  } = state;

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => {
      setNotice("");
    }, 5000);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = "TX-Pathwing Admin Console";
    return () => {
      document.title = originalTitle;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMobileNav(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setMobileNav]);

  useEffect(() => {
    document.body.style.overflow = mobileNav ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNav]);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth > 768) {
        setMobileNav(false);
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setMobileNav]);

  function handleNavigate(targetPage, href) {
    if (href) {
      setMobileNav(false);
      navigate(href);
      return;
    }
    setPage(targetPage);
    setMobileNav(false);
  }

  const handleLogout = () => logout("/");

  const activeRecordName = useMemo(() => {
    if (page === "Courses" && selectedCourse) return selectedCourse.title;
    return null;
  }, [page, selectedCourse]);

  return (
    <div className="app-shell">
      <AdminTopbar mobileNav={mobileNav} setMobileNav={setMobileNav} />

      <div className="layout">
        <Sidebar
          navConfig={navConfig}
          page={page}
          onNavigate={handleNavigate}
          mobileNav={mobileNav}
          setMobileNav={setMobileNav}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          onLogout={handleLogout}
          counts={{
            instructors: instructors.length,
            approvals: approvalsCount
          }}
        />

        <main className="main">
          <div className="breadcrumb">
            <span>Pathwing</span>
            <span>/</span>
            <span>Platform</span>
            <span>/</span>
            <strong
              className="clickable-crumb"
              onClick={() => {
                if (activeRecordName) {
                  setSelectedCourse(null);
                }
              }}
            >
              {page}
            </strong>
            {activeRecordName && (
              <>
                <span>/</span>
                <strong className="text-blue">{activeRecordName}</strong>
              </>
            )}
          </div>

          <div className="page-content">
            {page !== "Courses" && (
              <div className="page-head">
                <div>
                  <h1>{page === "Overview" ? "Platform Overview" : page}</h1>
                  <p>{pageDescriptions[page] || "Platform Administration Console"}</p>
                </div>
              </div>
            )}

            {notice && (
              <div className="adm-toast-popup" role="alert">
                <div className="adm-toast-icon">
                  <CheckCircle2 size={18} />
                </div>
                <div className="adm-toast-content">
                  <span className="adm-toast-message">{notice}</span>
                </div>
                <button
                  className="adm-toast-close"
                  onClick={() => setNotice("")}
                  aria-label="Dismiss notification"
                >
                  <X size={16} />
                </button>
                <div className="adm-toast-progress" />
              </div>
            )}

            <AdminPageRouter {...state} />

            <footer>
              TX-PATHWING PLATFORM ADMIN CONSOLE
              <span>Super Admin Operations · Multi-Tenant Architecture</span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
