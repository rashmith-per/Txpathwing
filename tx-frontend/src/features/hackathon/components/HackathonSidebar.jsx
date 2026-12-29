import React from "react";
import { ArrowLeft, LogOut, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import txIcon from "../../../../assets/logos/tx-icon.jpg";
import { useAuth } from "../../../shared/authContext.jsx";

export function HackathonSidebar({
  mobileOpen,
  setMobileOpen,
  navItems,
  active,
  setActive,
  onLogout
}) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const judgeName = profile?.full_name || "Admin";
  return (
    <aside className={`hd-sidebar ${mobileOpen ? "hd-sidebar-open" : ""}`}>
      <div className="hd-sidebar-header">
        <div className="hd-logo">
          <img
            src={txIcon}
            alt="TX Logo"
            style={{ width: "28px", height: "28px", objectFit: "contain", borderRadius: "4px" }}
          />
        </div>

        <div className="hd-brand">
          <div className="hd-brand-title">Hackathon</div>
          <div className="hd-brand-sub">Judge Portal</div>
        </div>

        <button
          className="hd-mobile-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X size={16} />
        </button>
      </div>

      <nav className="hd-nav">
        {navItems.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => {
                setActive(item.id);
                setMobileOpen(false);
              }}
              className={`hd-nav-item ${isActive ? "hd-nav-active" : ""}`}
            >
              <Icon className="hd-nav-icon" />
              <span className="hd-nav-label">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className={`hd-badge hd-badge-${item.color} ${isActive ? "hd-badge-active" : ""}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
        <button type="button" className="hd-nav-item" onClick={() => navigate("/admin-dashboard")}>
          <ArrowLeft className="hd-nav-icon" />
          <span className="hd-nav-label">Back to Admin Console</span>
        </button>
      </nav>

      <div className="hd-sidebar-footer">
        <div className="hd-user-card">
          <div className="hd-user-avatar">{judgeName.slice(0, 1).toUpperCase()}</div>
          <div className="hd-user-info">
            <div className="hd-user-email">{user?.email}</div>
            <div className="hd-user-role">{judgeName}</div>
          </div>
          <button
            className="hd-logout-btn"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
