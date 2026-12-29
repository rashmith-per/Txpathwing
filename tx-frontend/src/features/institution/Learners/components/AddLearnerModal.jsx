import { useState } from "react";
import { X, AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { LearnerModel } from "../backend/models/LearnerModel.js";
import { learnerApi } from "../services/learnerApi.js";
import { PersonalSection, AcademicSection, AccountSection } from "./LearnerFormSections.jsx";

const SECTION_BY_TAB = {
  personal: PersonalSection,
  academic: AcademicSection,
  account: AccountSection,
};
import { useAuth } from "../../../../shared/authContext.jsx";

export default function AddLearnerModal({ isOpen, onClose, onSuccess, showMessage }) {
  const { profile } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    gender: "Male",
    address: "",
    learnerId: LearnerModel.generateLearnerId(),
    institution: profile?.entity_name ?? "",
    department: "CSE",
    course: "",
    batch: "2026–27",
    enrollmentDate: new Date().toISOString().split("T")[0],
    learningStatus: "On track",
    loginEmail: "",
    accountStatus: "Active",
    assignedRole: "student"
  });

  const [activeTab, setActiveTab] = useState("personal"); // personal, academic, account
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keep hooks before early return
  if (!isOpen) return null;

  const handleGenerateId = () => {
    setFormData((prev) => ({
      ...prev,
      learnerId: LearnerModel.generateLearnerId()
    }));
  };

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "email" && (!prev.loginEmail || prev.loginEmail === prev.email)) {
        next.loginEmail = value;
      }
      return next;
    });

    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    setServerError("");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setServerError("");

    const validation = LearnerModel.validate(formData, false);
    if (!validation.isValid) {
      setErrors(validation.errors);
      if (validation.errors.fullName || validation.errors.email || validation.errors.phone) {
        setActiveTab("personal");
      } else if (validation.errors.department || validation.errors.course || validation.errors.batch || validation.errors.learnerId) {
        setActiveTab("academic");
      }
      return;
    }

    try {
      setIsSubmitting(true);
      await learnerApi.createLearner(formData);
      showMessage(`Learner ${formData.fullName} added successfully.`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      if (err.validationErrors) {
        setErrors(err.validationErrors);
      }
      setServerError(err.message || "Failed to create learner");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ActiveSection = SECTION_BY_TAB[activeTab];

  return (
    <div className="staff-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="staff-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="staff-modal-header">
          <div className="modal-title-wrap">
            <span className="modal-header-icon"><UserPlus size={18} /></span>
            <div>
              <h2>Add New Learner</h2>
              <p>Enroll a new student into your organization.</p>
            </div>
          </div>
          <button className="icon-button modal-close-btn" type="button" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="profile-tabs-nav" style={{ padding: "0 20px" }}>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "personal" ? "profile-tab-active" : ""}`}
            onClick={() => setActiveTab("personal")}
          >
            1. Personal Info
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "academic" ? "profile-tab-active" : ""}`}
            onClick={() => setActiveTab("academic")}
          >
            2. Academic Info
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "account" ? "profile-tab-active" : ""}`}
            onClick={() => setActiveTab("account")}
          >
            3. Account Info
          </button>
        </div>

        {serverError && (
          <div className="staff-error-banner" style={{ margin: "16px 20px 0" }}>
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="staff-modal-body" style={{ minHeight: "360px" }}>
            <ActiveSection
              formData={formData}
              errors={errors}
              onChange={handleChange}
              onGenerateId={handleGenerateId}
            />
          </div>

          <div className="staff-modal-footer">
            <button type="button" className="secondary-action" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <div className="footer-right-buttons">
              {activeTab === "personal" && (
                <button type="button" className="primary-action" onClick={() => setActiveTab("academic")}>
                  Continue to Academic Info →
                </button>
              )}
              {activeTab === "academic" && (
                <button type="button" className="primary-action" onClick={() => setActiveTab("account")}>
                  Continue to Account Info →
                </button>
              )}
              {activeTab === "account" && (
                <button type="submit" className="primary-action btn-submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="spinner-inline" />
                  ) : (
                    <>
                      <CheckCircle2 size={16} /> Save Learner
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
