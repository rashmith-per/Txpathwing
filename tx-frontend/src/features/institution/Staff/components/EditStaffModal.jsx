import { useState, useEffect } from "react";
import { X, Pencil, AlertCircle, CheckCircle } from "lucide-react";
import StaffSectionTabs from "./staffForm/StaffSectionTabs.jsx";
import StaffPersonalFields from "./staffForm/StaffPersonalFields.jsx";
import StaffProfessionalFields from "./staffForm/StaffProfessionalFields.jsx";
import StaffAccountFields from "./staffForm/StaffAccountFields.jsx";
import { validateStaffForm } from "./staffForm/staffFormValidation.js";

export default function EditStaffModal({ isOpen, staff, onClose, onSave }) {
  const [activeSection, setActiveSection] = useState("personal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: staff?.name || "",
    email: staff?.email || "",
    phone: staff?.phone || "",
    dob: staff?.dob || "",
    gender: staff?.gender || "Male",
    address: staff?.address || "",
    staffId: staff?.staffId || "",
    department: staff?.department || "CSE",
    designation: staff?.designation || "",
    employmentType: staff?.employmentType || "Full-time",
    joiningDate: staff?.joiningDate || "",
    category: staff?.category || "Teaching",
    reportingManager: staff?.reportingManager || "",
    qualification: staff?.qualification || "",
    experience: staff?.experience || "",
    username: staff?.username || "",
    status: staff?.status || "Active",
    role: staff?.role || "faculty",
  });

  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name || "",
        email: staff.email || "",
        phone: staff.phone || "",
        dob: staff.dob || "",
        gender: staff.gender || "Male",
        address: staff.address || "",
        staffId: staff.staffId || "",
        department: staff.department || "CSE",
        designation: staff.designation || "",
        employmentType: staff.employmentType || "Full-time",
        joiningDate: staff.joiningDate || "",
        category: staff.category || "Teaching",
        reportingManager: staff.reportingManager || "",
        qualification: staff.qualification || "",
        experience: staff.experience || "",
        username: staff.username || "",
        status: staff.status || "Active",
        role: staff.role || "faculty",
      });
      setErrors({});
      setServerError("");
    }
  }, [staff]);

  if (!isOpen || !staff) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError("");

    try {
      await onSave(staff.id, formData);
      onClose();
    } catch (err) {
      setServerError(err.message || "Failed to update staff member.");
      if (err.field) {
        setErrors((prev) => ({ ...prev, [err.field]: err.message }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="staff-modal-scrim" role="dialog" aria-modal="true" aria-labelledby="edit-staff-title">
      <div className="staff-modal-card staff-modal-lg">
        {/* Modal Header */}
        <div className="staff-modal-header">
          <div className="modal-header-icon-box">
            <Pencil size={18} />
          </div>
          <div className="modal-header-titles">
            <h2 id="edit-staff-title">Edit Staff Profile: {staff.name}</h2>
            <p>Update employment credentials, designation, contact info, or permissions</p>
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
          errors={errors}
        />

        {serverError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="staff-modal-form">
          {activeSection === "personal" && (
            <StaffPersonalFields idPrefix="edit-staff" formData={formData} errors={errors} onChange={handleChange} />
          )}
          {activeSection === "professional" && (
            <StaffProfessionalFields idPrefix="edit-staff" formData={formData} errors={errors} onChange={handleChange} />
          )}
          {activeSection === "account" && (
            <StaffAccountFields idPrefix="edit-staff" formData={formData} onChange={handleChange} statusLabel="Account Status" />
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

            <button
              type="submit"
              className="primary-action btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner-inline" />
                  <span>Updating Staff...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={15} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
