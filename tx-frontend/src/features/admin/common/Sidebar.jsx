import React, { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  LogOut,
} from "lucide-react";
import { getUser, signOut } from "../../../shared/session.js";
import { useBrand } from "../../../shared/brand.js";

export function Sidebar({
  navConfig,
  page,
  onNavigate,
  mobileNav,
  setMobileNav,
  sidebarCollapsed,
  setSidebarCollapsed,
  counts
}) {
  const brand = useBrand("TX-Pathwing");
  const adminName = getUser()?.full_name || "Admin";
  // Collapsible nested navigation groups
  const [collapsedGroups, setCollapsedGroups] = useState({});

  function toggleGroup(groupTitle) {
    setCollapsedGroups(prev => ({
      ...prev,
      [groupTitle]: !prev[groupTitle]
    }));
  }

  function getBadgeCount(itemName) {
    if (itemName === "Instructors" || itemName === "Instructor") return counts.instructors || null;
    if (itemName === "Approvals") return counts.approvals > 0 ? counts.approvals : null;
    return null;
  }

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileNav && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileNav(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Navigation Panel */}
      <aside
        className={`sidebar ${sidebarCollapsed ? "collapsed" : ""} ${mobileNav ? "mobile-open" : ""}`}
        aria-label="Platform Sidebar Navigation"
      >
        {/* Mobile-Only Header inside Drawer */}
        <div className="mobile-drawer-header">
          <div className="drawer-brand">
            <div className="brand-mark small">
              <img src={brand.logo} alt="" className="brand-logo-img" />
            </div>
            <span className="drawer-title">{brand.name} Admin</span>
          </div>
          <button
            className="icon-button close-drawer-btn"
            onClick={() => setMobileNav(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Desktop / Tablet Collapse & Expand Controls */}
        <div className="sidebar-controls">
          {/* Collapse/Expand Toggle Button */}
          <button
            type="button"
            className="collapse-toggle-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Expand sidebar navigation" : "Collapse sidebar to icon-only mode"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Scrollable Navigation Items Area */}
        <div className="sidebar-nav-scroll">
          {navConfig.map(group => {
            const isGroupCollapsed = !!collapsedGroups[group.group];
            const hasActiveChild = group.items.some(item => item.name === page);

            return (
              <div
                className={`nav-group ${isGroupCollapsed && !sidebarCollapsed ? "group-collapsed" : ""}`}
                key={group.group}
              >
                {!sidebarCollapsed ? (
                  <button
                    type="button"
                    className="nav-group-header"
                    onClick={() => toggleGroup(group.group)}
                    aria-expanded={!isGroupCollapsed}
                    title={`${isGroupCollapsed ? "Expand" : "Collapse"} ${group.group} group`}
                  >
                    <span className="nav-label">{group.group}</span>
                    <span className="group-chevron">
                      {isGroupCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                    </span>
                  </button>
                ) : (
                  <div className="collapsed-group-divider" title={group.group} />
                )}

                {(!isGroupCollapsed || sidebarCollapsed) && (
                  <div className="nav-group-items">
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const isActive = page === item.name;
                      const count = getBadgeCount(item.name);

                      return (
                        <div key={item.name} className="nav-item-wrapper">
                          <button
                            type="button"
                            className={`nav-item ${isActive ? "active" : ""}`}
                            onClick={() => onNavigate(item.name, item.href)}
                            aria-current={isActive ? "page" : undefined}
                            title={sidebarCollapsed ? `${item.name}${count ? ` (${count})` : ""}` : undefined}
                          >
                            <Icon size={18} className="nav-icon" />
                            {!sidebarCollapsed && <span className="nav-text">{item.name}</span>}
                            {!sidebarCollapsed && count !== null && (
                              <small className="nav-counter">{count}</small>
                            )}
                            {sidebarCollapsed && count !== null && (
                              <span className="collapsed-dot" />
                            )}
                          </button>

                          {/* Hover Tooltip in Collapsed Mode */}
                          {sidebarCollapsed && (
                            <div className="sidebar-tooltip" role="tooltip">
                              <span>{item.name}</span>
                              {count !== null && <small>{count}</small>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* User / Profile Footer Section */}
        <div className={`sidebar-user ${sidebarCollapsed ? "collapsed-user" : ""}`}>
          <div className="avatar" title={adminName}>
            {adminName.slice(0, 2).toUpperCase()}
          </div>

          {!sidebarCollapsed && (
            <div className="user-info">
              <strong>{adminName}</strong>
              <small>{getUser()?.organization}</small>
            </div>
          )}

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={signOut}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>

        </div>
      </aside>
    </>
  );
}
