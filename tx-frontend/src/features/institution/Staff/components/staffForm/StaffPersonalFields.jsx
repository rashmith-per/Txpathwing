import { GENDERS } from "../../staffData.js";

export default function StaffPersonalFields({ idPrefix, formData, errors, onChange, placeholders = {} }) {
  return (
    <div className="form-section-body">
        <div className="form-grid-2col">
          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-name`}>
              Full Name <span className="field-required">*</span>
            </label>
            <input
              id={`${idPrefix}-name`}
              type="text"
              className={`form-text-input ${errors.name ? "input-has-error" : ""}`}
              placeholder={placeholders.name}
              value={formData.name}
              onChange={(e) => onChange("name", e.target.value)}
              required
            />
            {errors.name && <span className="field-error-msg">{errors.name}</span>}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-email`}>
              Official Email <span className="field-required">*</span>
            </label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              className={`form-text-input ${errors.email ? "input-has-error" : ""}`}
              placeholder={placeholders.email}
              value={formData.email}
              onChange={(e) => onChange("email", e.target.value)}
              required
            />
            {errors.email && <span className="field-error-msg">{errors.email}</span>}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-phone`}>
              Phone Number <span className="field-required">*</span>
            </label>
            <input
              id={`${idPrefix}-phone`}
              type="tel"
              className={`form-text-input ${errors.phone ? "input-has-error" : ""}`}
              placeholder={placeholders.phone}
              value={formData.phone}
              onChange={(e) => onChange("phone", e.target.value)}
              required
            />
            {errors.phone && <span className="field-error-msg">{errors.phone}</span>}
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-gender`}>Gender</label>
            <select
              id={`${idPrefix}-gender`}
              className="form-text-input"
              value={formData.gender}
              onChange={(e) => onChange("gender", e.target.value)}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-dob`}>Date of Birth</label>
            <input
              id={`${idPrefix}-dob`}
              type="date"
              className="form-text-input"
              value={formData.dob}
              onChange={(e) => onChange("dob", e.target.value)}
            />
          </div>
        </div>

        <div className="form-field-group full-width-field">
          <label htmlFor={`${idPrefix}-address`}>Residential / Official Address</label>
          <textarea
            id={`${idPrefix}-address`}
            className="form-textarea-input"
            rows={2}
            placeholder={placeholders.address}
            value={formData.address}
            onChange={(e) => onChange("address", e.target.value)}
          />
        </div>
      </div>
  );
}
