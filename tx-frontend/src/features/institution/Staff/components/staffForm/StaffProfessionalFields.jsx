import { Sparkles } from "lucide-react";
import { departments } from "../../../Overview/overviewData.js";
import { EMPLOYMENT_TYPES, STAFF_CATEGORIES } from "../../staffData.js";

function StaffIdLabel({ idPrefix, onGenerateId }) {
  const label = (
    <label htmlFor={`${idPrefix}-id`}>
      Staff ID <span className="field-required">*</span>
    </label>
  );
  if (!onGenerateId) return label;

  return (
    <div className="label-with-addon">
      {label}
      <button
        type="button"
        className="btn-text-sparkle"
        onClick={onGenerateId}
        title="Auto-generate a unique staff identifier"
      >
        <Sparkles size={12} /> Auto-Generate
      </button>
    </div>
  );
}

export default function StaffProfessionalFields({ idPrefix, formData, errors, onChange, onGenerateId, placeholders = {} }) {
  return (
    <div className="form-section-body">
        <div className="form-grid-2col">
          <div className="form-field-group">
            <StaffIdLabel idPrefix={idPrefix} onGenerateId={onGenerateId} />
            <input
              id={`${idPrefix}-id`}
              type="text"
              className={`form-text-input ${errors.staffId ? "input-has-error" : ""}`}
              value={formData.staffId}
              onChange={(e) => onChange("staffId", e.target.value.toUpperCase())}
              required
            />
            {errors.staffId && <span className="field-error-msg">{errors.staffId}</span>}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-dept`}>
              Department <span className="field-required">*</span>
            </label>
            <select
              id={`${idPrefix}-dept`}
              className="form-text-input"
              value={formData.department}
              onChange={(e) => onChange("department", e.target.value)}
              required
            >
              {departments.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} Engineering
                </option>
              ))}
            </select>
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-desig`}>
              Designation / Title <span className="field-required">*</span>
            </label>
            <input
              id={`${idPrefix}-desig`}
              type="text"
              className={`form-text-input ${errors.designation ? "input-has-error" : ""}`}
              placeholder={placeholders.designation}
              value={formData.designation}
              onChange={(e) => onChange("designation", e.target.value)}
              required
            />
            {errors.designation && (
              <span className="field-error-msg">{errors.designation}</span>
            )}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-emp-type`}>Employment Type</label>
            <select
              id={`${idPrefix}-emp-type`}
              className="form-text-input"
              value={formData.employmentType}
              onChange={(e) => onChange("employmentType", e.target.value)}
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-category`}>Staff Category</label>
            <select
              id={`${idPrefix}-category`}
              className="form-text-input"
              value={formData.category}
              onChange={(e) => onChange("category", e.target.value)}
            >
              {STAFF_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-joining-date`}>
              Joining Date <span className="field-required">*</span>
            </label>
            <input
              id={`${idPrefix}-joining-date`}
              type="date"
              className={`form-text-input ${errors.joiningDate ? "input-has-error" : ""}`}
              value={formData.joiningDate}
              onChange={(e) => onChange("joiningDate", e.target.value)}
              required
            />
            {errors.joiningDate && (
              <span className="field-error-msg">{errors.joiningDate}</span>
            )}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-manager`}>Reporting Manager</label>
            <input
              id={`${idPrefix}-manager`}
              type="text"
              className="form-text-input"
              value={formData.reportingManager}
              onChange={(e) => onChange("reportingManager", e.target.value)}
            />
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-qual`}>Qualification</label>
            <input
              id={`${idPrefix}-qual`}
              type="text"
              className="form-text-input"
              placeholder={placeholders.qualification}
              value={formData.qualification}
              onChange={(e) => onChange("qualification", e.target.value)}
            />
          </div>
        </div>
      </div>
  );
}
