import { useState } from "react";
import { X, Pencil, Building, Shield, User, Briefcase, History } from "lucide-react";
import StaffStatusBadge from "./StaffStatusBadge.jsx";
import { ROLE_DEFINITIONS } from "../staffData.js";

import { PersonalPanel, ProfessionalPanel, EmploymentPanel } from "./staffProfile/PersonalPanels.jsx";
import { AccountPanel, ActivityPanel } from "./staffProfile/AccountPanels.jsx";

const TABS = [
  { id: "personal", Icon: User, label: () => "Personal Details" },
  { id: "professional", Icon: Building, label: () => "Professional Details" },
  { id: "employment", Icon: Briefcase, label: () => "Employment Info" },
  { id: "account", Icon: Shield, label: () => "Account & Permissions" },
  { id: "activity", Icon: History, label: (staff) => <>Activity History ({staff.activityLogs?.length || 0})</> },
];

const PANEL_BY_TAB = {
  personal: PersonalPanel,
  professional: ProfessionalPanel,
  employment: EmploymentPanel,
  account: AccountPanel,
  activity: ActivityPanel,
};

export default function StaffProfileModal({ isOpen, staff, onClose, onEdit, canEdit }) {
  const [activeTab, setActiveTab] = useState("personal");

  if (!isOpen || !staff) return null;

  const roleDef = ROLE_DEFINITIONS[staff.role] || {
    name: staff.roleName || staff.role,
    description: "Standard institution personnel",
    permissions: staff.permissions || [],
  };

  const ActivePanel = PANEL_BY_TAB[activeTab];

  return (
    <div className="staff-modal-scrim" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="staff-modal-card staff-modal-lg">
        {/* Profile Card Header Banner */}
        <div className="staff-profile-banner">
          <button
            type="button"
            className="modal-close-button profile-banner-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>

          <div className="profile-banner-content">
            <div className="profile-banner-info">
              <div className="profile-banner-title-row">
                <h2 id="profile-title">{staff.name}</h2>
                <StaffStatusBadge status={staff.status} />
              </div>

              <p className="profile-banner-role-line">
                <span className="profile-banner-id">{staff.staffId}</span>
                <span className="bullet-sep">•</span>
                <span className="profile-banner-desig">{staff.designation}</span>
                <span className="bullet-sep">•</span>
                <span className="profile-banner-dept">{staff.department} Engineering</span>
                <span className="bullet-sep">•</span>
                <span className="profile-banner-cat">{staff.category} Staff</span>
              </p>
            </div>

            {canEdit && (
              <button
                type="button"
                className="primary-action profile-edit-btn"
                onClick={() => {
                  onClose();
                  onEdit(staff);
                }}
              >
                <Pencil size={14} />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="profile-tabs-nav" role="tablist">
          {TABS.map(({ id, Icon, label }) => (
            <button
              key={id}
              type="button"
              className={`profile-tab-btn ${activeTab === id ? "active-profile-tab" : ""}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} />
              <span>{label(staff)}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Panels */}
        <div className="profile-tab-content">
          <ActivePanel staff={staff} roleDef={roleDef} />
        </div>

        {/* Modal Footer */}
        <div className="staff-modal-footer">
          <button type="button" className="secondary-action" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
