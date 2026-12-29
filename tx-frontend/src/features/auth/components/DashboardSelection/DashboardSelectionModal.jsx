import React, { useEffect } from "react";
import {
  GraduationCap,
  Settings,
  Building2,
  X,
} from "lucide-react";
import "./DashboardSelectionModal.css";

const DASHBOARDS = [
  {
    key: "student",
    icon: GraduationCap,
    title: "Student",
    roleName: "Student",
    description: "Access your dashboard, courses, payments & clearance.",
  },
  {
    key: "institution",
    icon: Building2,
    title: "Organization",
    roleName: "Organization",
    description: "Colleges and organizations: register and manage your account.",
  },
  {
    key: "management",
    icon: Settings,
    title: "Management",
    roleName: "Management",
    description: "Instructors and administrators: courses, users and platform controls.",
  },
];

export default function DashboardSelectionModal({
  isOpen = false,
  onClose,
  onSelectRole,
}) {
  useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="selection-popup" role="dialog" aria-modal="true">
      <div className="selection-overlay" onClick={onClose} />

      <div className="selection-box">
        <button
          type="button"
          className="selection-close"
          onClick={onClose}
          aria-label="Close dashboard selection"
        >
          <X size={18} />
        </button>

        <div className="selection-header">
          <h1 className="selection-title">WELCOME TO TX-PATHWING PORTAL</h1>
          <p className="selection-subtitle">Select your role to access the system</p>
        </div>

        <div className="selection-grid">
          {DASHBOARDS.map((dash) => {
            const Icon = dash.icon;
            return (
              <div
                key={dash.key}
                className="selection-card"
                onClick={() => onSelectRole(dash.key)}
                tabIndex={0}
                role="button"
                aria-label={`Select ${dash.title} Dashboard`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectRole(dash.key);
                  }
                }}
              >
                <div className="selection-card-icon">
                  <Icon size={30} strokeWidth={2.2} />
                </div>
                <h2 className="selection-card-title">{dash.title}</h2>
                <p className="selection-card-desc">{dash.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
