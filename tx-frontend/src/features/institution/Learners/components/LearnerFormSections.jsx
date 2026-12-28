import { Sparkles } from "lucide-react";
import {
  DEPARTMENTS,
  BATCHES,
  GENDERS,
  DEFAULT_COURSES,
  LEARNER_STATUSES,
  ACCOUNT_STATUSES
} from "../backend/models/LearnerModel.js";

export function PersonalSection({ formData, errors, onChange }) {
  return (
    <div className="form-section">
      <div className="form-grid-2">
        <div className="form-field">
          <label>Full Name <span className="req-star">*</span></label>
          <input
            type="text"
            placeholder="e.g. Aarav Reddy"
            value={formData.fullName}
            onChange={(e) => onChange("fullName", e.target.value)}
            className={errors.fullName ? "field-error-input" : ""}
          />
          {errors.fullName && <span className="field-error-msg">{errors.fullName}</span>}
        </div>

        <div className="form-field">
          <label>Official Email <span className="req-star">*</span></label>
          <input
            type="email"
            placeholder="e.g. aarav.reddy@kits.edu"
            value={formData.email}
            onChange={(e) => onChange("email", e.target.value)}
            className={errors.email ? "field-error-input" : ""}
          />
          {errors.email && <span className="field-error-msg">{errors.email}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label>Phone Number <span className="req-star">*</span></label>
          <input
            type="tel"
            placeholder="e.g. +91 98765 43210"
            value={formData.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            className={errors.phone ? "field-error-input" : ""}
          />
          {errors.phone && <span className="field-error-msg">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label>Date of Birth</label>
          <input
            type="date"
            value={formData.dob}
            onChange={(e) => onChange("dob", e.target.value)}
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label>Gender</label>
          <select
            value={formData.gender}
            onChange={(e) => onChange("gender", e.target.value)}
          >
            {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div className="form-field">
          <label>Permanent Address</label>
          <input
            type="text"
            placeholder="e.g. Kakatiya Colony, Warangal"
            value={formData.address}
            onChange={(e) => onChange("address", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export function AcademicSection({ formData, errors, onChange, onGenerateId }) {
  return (
    <div className="form-section">
      <div className="form-grid-2">
        <div className="form-field">
          <label>Learner ID <span className="req-star">*</span></label>
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={formData.learnerId}
              onChange={(e) => onChange("learnerId", e.target.value)}
              className={errors.learnerId ? "field-error-input" : ""}
            />
            <button
              type="button"
              className="secondary-action"
              onClick={onGenerateId}
              title="Generate random ID"
            >
              <Sparkles size={14} /> Auto
            </button>
          </div>
          {errors.learnerId && <span className="field-error-msg">{errors.learnerId}</span>}
        </div>

        <div className="form-field">
          <label>Institution</label>
          <input
            type="text"
            value={formData.institution}
            onChange={(e) => onChange("institution", e.target.value)}
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label>Department <span className="req-star">*</span></label>
          <select
            value={formData.department}
            onChange={(e) => onChange("department", e.target.value)}
            className={errors.department ? "field-error-input" : ""}
          >
            {DEPARTMENTS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
          </select>
          {errors.department && <span className="field-error-msg">{errors.department}</span>}
        </div>

        <div className="form-field">
          <label>Enrolled Course / Programme <span className="req-star">*</span></label>
          <select
            value={formData.course}
            onChange={(e) => onChange("course", e.target.value)}
            className={errors.course ? "field-error-input" : ""}
          >
            {DEFAULT_COURSES.map((course) => <option key={course} value={course}>{course}</option>)}
          </select>
          {errors.course && <span className="field-error-msg">{errors.course}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label>Batch Cohort <span className="req-star">*</span></label>
          <select
            value={formData.batch}
            onChange={(e) => onChange("batch", e.target.value)}
          >
            {BATCHES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div className="form-field">
          <label>Enrollment Date</label>
          <input
            type="date"
            value={formData.enrollmentDate}
            onChange={(e) => onChange("enrollmentDate", e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label>Learning Status</label>
        <select
          value={formData.learningStatus}
          onChange={(e) => onChange("learningStatus", e.target.value)}
        >
          {LEARNER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

export function AccountSection({ formData, onChange }) {
  return (
    <div className="form-section">
      <div className="form-grid-2">
        <div className="form-field">
          <label>Login Email</label>
          <input
            type="email"
            value={formData.loginEmail}
            onChange={(e) => onChange("loginEmail", e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Account Status</label>
          <select
            value={formData.accountStatus}
            onChange={(e) => onChange("accountStatus", e.target.value)}
          >
            {ACCOUNT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label>Assigned Role</label>
        <input
          type="text"
          value={formData.assignedRole}
          disabled
          style={{ background: "#f1f5f9" }}
        />
        <small style={{ color: "var(--muted)", marginTop: "4px", display: "block" }}>
          Standard role assigned to enrolled institution learners.
        </small>
      </div>
    </div>
  );
}
