import { STAFF_STATUSES, ROLE_DEFINITIONS } from "../../staffData.js";

export default function StaffAccountFields({ idPrefix, formData, onChange, statusLabel, placeholders = {} }) {
  return (
    <div className="form-section-body">
        <div className="form-grid-2col">
          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-username`}>Username</label>
            <input
              id={`${idPrefix}-username`}
              type="text"
              className="form-text-input"
              placeholder={placeholders.username}
              value={formData.username}
              onChange={(e) => onChange("username", e.target.value)}
            />
          </div>

          <div className="form-field-group">
            <label htmlFor={`${idPrefix}-status`}>{statusLabel}</label>
            <select
              id={`${idPrefix}-status`}
              className="form-text-input"
              value={formData.status}
              onChange={(e) => onChange("status", e.target.value)}
            >
              {STAFF_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="role-selection-box">
          <label className="section-label-strong">Assign Role & System Permissions</label>
          <div className="role-cards-list">
            {Object.values(ROLE_DEFINITIONS).map((r) => (
              <label
                key={r.id}
                className={`role-option-card ${formData.role === r.id ? "role-card-active" : ""}`}
              >
                <input
                  type="radio"
                  name={`${idPrefix}-role`}
                  value={r.id}
                  checked={formData.role === r.id}
                  onChange={(e) => onChange("role", e.target.value)}
                  className="role-radio-input"
                />
                <div className="role-option-info">
                  <div className="role-name-row">
                    <strong>{r.name}</strong>
                    <span className="role-pill-preview">{r.id}</span>
                  </div>
                  <p>{r.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
  );
}
