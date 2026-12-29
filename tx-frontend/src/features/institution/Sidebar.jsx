
import { Building2, X, LogOut, Shield } from "lucide-react";
import txIcon from "../../../assets/logos/tx-icon.jpg";
import { navigation } from "./sidebarData.js";
import "./Sidebar.css";
import { useAuth } from "../../shared/authContext.jsx";

export default function Sidebar({
  activeNav,
  onNavigate,
  open,
  onClose,
  onLogout,
}) {
  const { profile } = useAuth();
  const organization = profile?.entity_name || "Organization";

  return (
    <aside
      className={`institution-sidebar${
        open ? " institution-sidebar-open" : ""
      }`}
    >
      {/* Brand */}
      <div className="institution-brand">
        <img src={txIcon} alt="TX Pathwing" />
        <span>Pathwing</span>

        <button
          className="icon-button mobile-close"
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Signed-in organization */}
      <div className="signed-in-label">SIGNED IN AS</div>

      <div className="institution-context">
        <Building2 size={17} />
        <div>
          <span>Organization</span>
          <strong>{organization}</strong>
        </div>
      </div>

      {/* Navigation */}
      <nav
        className="institution-nav"
        aria-label="Organization navigation"
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label}>
              {item.group && (
                <div className="nav-group-label">
                  {item.group}
                </div>
              )}

              <button
                type="button"
                className={`nav-item${
                  activeNav === item.label
                    ? " nav-item-active"
                    : ""
                }`}
                onClick={() => onNavigate(item.label)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                              </button>
            </div>
          );
        })}
      </nav>

      {/* Profile and Logout */}
      <div className="sidebar-profile">
        <div className="profile-role-badge">
          <Shield size={15} />
        </div>

        <div className="profile-details">
          <strong>{profile?.contact_name || organization}</strong>
          <span>Admin · {organization}</span>
        </div>

        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={onLogout}
          title="Sign out & Exit"
          aria-label="Sign out & Exit"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
