import React, { useState } from "react";
import PortalDashboardHeader from "./PortalDashboardHeader";
import PortalDashboardSidebar from "./PortalDashboardSidebar";
import PortalUserProfileModal from "./PortalUserProfileModal";
import "./PortalDashboardLayout.css";
import "./PortalSharedModules.css";

export default function PortalDashboardLayout({
  user: propUser,
  category = "institution",
  modules = [],
  activeModule,
  onSelectModule,
  search,
  onSearchChange,
  children,
}) {
  const currentUser = propUser ?? null;
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className={`pdb-shell theme-${category}`}>
      {/* Mobile backdrop */}
      {isMobileNavOpen && (
        <div
          className="pdb-mobile-scrim"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <PortalDashboardSidebar
        user={currentUser}
        category={category}
        modules={modules}
        activeModule={activeModule}
        onSelectModule={onSelectModule}
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      {/* Main Body */}
      <div className="pdb-main-body">
        <PortalDashboardHeader
          activeModule={activeModule}
          search={search}
          onSearchChange={onSearchChange}
          onToggleMobileNav={() => setIsMobileNavOpen((o) => !o)}
        />

        <main className="pdb-content-area">{children}</main>
      </div>

      {/* User Profile Modal */}
      <PortalUserProfileModal
        isOpen={isProfileOpen}
        user={currentUser}
        onClose={() => setIsProfileOpen(false)}
      />
    </div>
  );
}
