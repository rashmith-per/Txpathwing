import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../../../shared/cart/cartStore.js";
import { useBrand } from "../../../../shared/brand.js";
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  Code2,
  Briefcase,
  X,
  ClipboardCheck,
  Award,
  Trophy,
  Compass,
  Calendar,
  ShoppingCart,
  PenLine,
  Building2,
  UserRound,
  LogOut,
} from "lucide-react";
import { signOut } from "../../../../shared/session.js";

export default function DashboardSidebar({
  userProfile,
  activeTab,
  onTabClick,
  enrollmentsCount = 0,
  mobileOpen = false,
  onCloseMobile,
}) {
  const cartCount = useCart().length;
  const brand = useBrand("Pathwing");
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
        { name: "Openings", icon: Building2 },
        { name: "Careers", icon: Briefcase },
        { name: "Leaderboard", icon: Trophy },
      ],
    },
    {
      section: "ACCOUNT",
      items: [{ name: "Profile", icon: UserRound }],
    },
  ];

  return (
    <aside className={`dashboard-sidebar ${mobileOpen ? "open" : ""}`}>
      {/* Brand */}
      <div className="sidebar-brand">
        <Link to="/student/dashboard" className="brand-link" title="Dashboard">
          <img src={brand.logo} alt="" className="brand-logo-img" style={{ objectFit: "contain" }} />
          <span className="brand-name">{brand.name}</span>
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

      {/* Profile Footer */}
      <div className="sidebar-profile">
        <div className="profile-info-group">
          <button type="button" className="profile-avatar" onClick={() => onTabClick("Profile")} aria-label="Open my profile" style={{ border: 0, padding: 0, overflow: "hidden", cursor: "pointer" }}>
            {(userProfile?.name || "Student").charAt(0).toUpperCase()}
          </button>
          <div className="profile-details">
            <h4 className="profile-name">{userProfile?.name || "Student"}</h4>
            <span className="profile-role">Learner</span>
          </div>
        </div>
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
  );
}
