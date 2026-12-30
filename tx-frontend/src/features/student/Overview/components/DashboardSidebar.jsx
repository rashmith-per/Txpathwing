import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../../../shared/cart/cartStore.js";
import txIcon from "../../../../../assets/logos/tx-icon.jpg";
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  Code2,
  Briefcase,
  LogOut,
  X,
  ClipboardCheck,
  Award,
  Trophy,
  Compass,
  Calendar,
  ShoppingCart,
  PenLine,
} from "lucide-react";

export default function DashboardSidebar({
  userProfile,
  activeTab,
  onTabClick,
  enrollmentsCount = 0,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
}) {
  const cartCount = useCart().length;
  const navigationGroups = [
    {
      section: "LEARN",
      items: [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "My courses", icon: BookOpen, count: enrollmentsCount },
        { name: "Explore courses", icon: Compass },
        { name: "Cart", icon: ShoppingCart, count: cartCount },
        { name: "Events", icon: Calendar },
        { name: "Blogs", label: "Blogs & Stories", icon: PenLine },
        { name: "Chat Instructor", icon: MessageSquare },
        { name: "Coding lab", icon: Code2 },
      ],
    },
    {
      section: "PROGRESS",
      items: [
        { name: "Assessments", icon: ClipboardCheck },
        { name: "Certificates", icon: Award },
      ],
    },
    {
      section: "NEXT",
      items: [
        { name: "Careers", icon: Briefcase },
        { name: "Leaderboard", icon: Trophy },
      ],
    },
  ];

  return (
    <aside className={`dashboard-sidebar ${mobileOpen ? "open" : ""}`}>
      {/* Brand */}
      <div className="sidebar-brand">
        <Link to="/student/dashboard" className="brand-link" title="Dashboard">
          <img src={txIcon} alt="TX Pathwing" className="brand-logo-img" />
          <span className="brand-name">Pathwing</span>
        </Link>
        <button
          type="button"
          className="sidebar-close-mobile"
          onClick={onCloseMobile}
          aria-label="Close sidebar navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Signed In Student Indicator */}
      <div className="sidebar-student-selector">
        <label>SIGNED IN ACCOUNT</label>
        <div className="sidebar-student-badge">
          <span className="sidebar-student-dot" />
          <span className="sidebar-student-email">
            {userProfile?.email}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-navigation">
        {navigationGroups.map((group) => (
          <div key={group.section} className="sidebar-nav-section">
            <span className="sidebar-section-title">{group.section}</span>
            <div className="sidebar-items-list">
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    className={`sidebar-nav-item ${isActive ? "active" : ""}`}
                    onClick={() => onTabClick(item.name)}
                  >
                    <div className="nav-item-left">
                      <IconComponent className="nav-item-icon" size={18} />
                      <span className="nav-item-label">{item.label ?? item.name}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span className="sidebar-count">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Profile & Logout Footer */}
      <div className="sidebar-profile">
        <div className="profile-info-group">
          <div className="profile-avatar">
            {(userProfile?.name || "Student").charAt(0).toUpperCase()}
          </div>
          <div className="profile-details">
            <h4 className="profile-name">{userProfile?.name || "Student"}</h4>
            <span className="profile-role">Learner</span>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={onLogout}
          title="Sign out of student account"
          aria-label="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
