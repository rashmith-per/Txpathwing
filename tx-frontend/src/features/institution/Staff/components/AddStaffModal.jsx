import { useState } from "react";
import { X, UserPlus, AlertCircle, CheckCircle } from "lucide-react";
import { departments } from "../../Overview/overviewData.js";
import { STAFF_ROLES } from "../staffData.js";
import StaffSectionTabs from "./staffForm/StaffSectionTabs.jsx";
import StaffPersonalFields from "./staffForm/StaffPersonalFields.jsx";
import StaffProfessionalFields from "./staffForm/StaffProfessionalFields.jsx";
import StaffAccountFields from "./staffForm/StaffAccountFields.jsx";
import { validateStaffForm } from "./staffForm/staffFormValidation.js";

const PLACEHOLDERS = {
  name: "e.g. Dr. Rajesh K. Varma",
  email: "rajesh.v@kitsw.ac.in",
  phone: "+91 98765 43210",
  address: "Street name, Quarter number, City, State, PIN",
  designation: "e.g. Associate Professor",
  qualification: "e.g. Ph.D. in Computer Science",
  username: "Login username",
};

const NEXT_SECTION = { personal: "professional", professional: "account" };

export default function AddStaffModal({ isOpen, onClose, onSave }) {
  const [activeSection, setActiveSection] = useState("personal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    // Personal
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "Male",
    address: "",

    // Professional
    staffId: `STF-${Math.floor(1000 + Math.random() * 9000)}`,
    department: departments[0]?.name || "CSE",
    designation: "Assistant Professor",
    employmentType: "Full-time",
    joiningDate: new Date().toISOString().split("T")[0],
    category: "Teaching",
    reportingManager: "Prof. K. Ashoka Reddy (Principal)",
    qualification: "M.Tech / Ph.D",
    experience: "5 Years",

    // Account
    username: "",
    status: "Active",
    role: STAFF_ROLES.FACULTY,
  });

  if (!isOpen) return null;

  const generateNewStaffId = () => {
    const randomId = `STF-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData((prev) => ({ ...prev, staffId: randomId }));
    if (errors.staffId) {
      setErrors((prev) => ({ ...prev, staffId: null }));
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      // Auto-sync username from email if not manually altered
      if (field === "email" && !prev.username) {
        next.username = value.split("@")[0] || "";
      }
      return next;
    });

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
    setServerError("");
  };

  const validate = () => {
    const errs = validateStaffForm(formData);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      // Navigate to first section with error
      if (errors.name || errors.email || errors.phone) {
        setActiveSection("personal");
      } else if (errors.staffId || errors.designation || errors.joiningDate) {
        setActiveSection("professional");
      }
      return;
    }

    setIsSubmitting(true);
    setServerError("");

    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      setServerError(err.message || "Failed to create staff member.");
      if (err.field) {
        setErrors((prev) => ({ ...prev, [err.field]: err.message }));
        if (err.field === "email" || err.field === "phone") setActiveSection("personal");
        if (err.field === "staffId") setActiveSection("professional");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="staff-modal-scrim" role="dialog" aria-modal="true" aria-labelledby="add-staff-title">
      <div className="staff-modal-card staff-modal-lg">
        {/* Modal Header */}
        <div className="staff-modal-header">
          <div className="modal-header-icon-box">
            <UserPlus size={18} />
          </div>
          <div className="modal-header-titles">
            <h2 id="add-staff-title">Enroll New Staff Member</h2>
            <p>Add faculty, administrative, or technical staff to institution registry</p>
          </div>
          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <StaffSectionTabs
          activeSection={activeSection}
          onSelect={setActiveSection}
          errors={errors} detailed
        />

        {/* Global Server Error Banner */}
        {serverError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="staff-modal-form">
          {activeSection === "personal" && (
            <StaffPersonalFields idPrefix="staff" formData={formData} errors={errors} onChange={handleChange} placeholders={PLACEHOLDERS} />
          )}
          {activeSection === "professional" && (
            <StaffProfessionalFields idPrefix="staff" formData={formData} errors={errors} onChange={handleChange} onGenerateId={generateNewStaffId} placeholders={PLACEHOLDERS} />
          )}
          {activeSection === "account" && (
            <StaffAccountFields idPrefix="staff" formData={formData} onChange={handleChange} statusLabel="Initial Account Status" placeholders={PLACEHOLDERS} />
          )}

          {/* Modal Footer Actions */}
          <div className="staff-modal-footer">
            <button
              type="button"
              className="secondary-action"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <div className="footer-right-buttons">
              {activeSection !== "account" ? (
                <button
                  type="button"
                  className="primary-action"
                  onClick={() => setActiveSection(NEXT_SECTION[activeSection])}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  className="primary-action btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="spinner-inline" />
                      <span>Saving Staff...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={15} />
                      <span>Save & Enroll Staff</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
