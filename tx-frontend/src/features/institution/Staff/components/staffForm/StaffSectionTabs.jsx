import { Building, Shield, User } from "lucide-react";

const SECTIONS = [
  { id: "personal", Icon: User, label: "1. Personal Information", errorFields: ["name", "email", "phone"] },
  { id: "professional", Icon: Building, label: "2. Professional Information", errorFields: ["staffId", "designation", "joiningDate"] },
  { id: "account", Icon: Shield, label: "3. Account & Role", errorFields: [] },
];

/** `detailed` adds tab ARIA state and the error dots (used by the add form). */
export default function StaffSectionTabs({ activeSection, onSelect, errors, detailed = false }) {
  return (
    <div className="form-sections-nav" role="tablist">
      {SECTIONS.map(({ id, Icon, label, errorFields }) => (
        <button
          key={id}
          type="button"
          className={`section-tab-btn ${activeSection === id ? "active-tab" : ""}`}
          onClick={() => onSelect(id)}
          role={detailed ? "tab" : undefined}
          aria-selected={detailed ? activeSection === id : undefined}
        >
          <Icon size={15} />
          <span>{label}</span>
          {detailed && errorFields.some((field) => errors[field]) && <span className="tab-error-dot" />}
        </button>
      ))}
    </div>
  );
}
