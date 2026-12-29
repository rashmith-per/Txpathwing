import React from "react";
import { Plus, Pencil, X } from "lucide-react";
import { FIELD_RULES } from "../../../../shared/fieldRules";
import { COURSE_CATEGORIES } from "../../../../shared/courses/courseCategories.js";

export function CourseModal({ mode, formData, setFormData, instructors = [], onClose, onSubmit }) {
  // A category saved before these choices existed stays selectable until changed.
  const categories = [...new Set([...COURSE_CATEGORIES, formData.category].filter(Boolean))];
  // Active accounts, plus whoever already holds this course.
  const options = instructors.filter(i => i.status === "Active" || i.id === formData.instructor_id);

  function handleChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  return (
    <div className="adm-modal-overlay" onClick={onClose}>
      <div className="adm-modal-window" onClick={e => e.stopPropagation()}>
        <div className="adm-modal-header">
          <div className="adm-modal-title-group">
            <div className="adm-modal-icon-wrap">
              {mode === "add" ? <Plus size={20} /> : <Pencil size={18} />}
            </div>
            <div>
              <h2 className="adm-modal-heading">{mode === "add" ? "Add New Course" : "Edit Course"}</h2>
              <p className="adm-modal-desc">
                {mode === "add"
                  ? "Configure catalog metadata, instructor, and publication status."
                  : "Update course curriculum, instructor, or status settings."}
              </p>
            </div>
          </div>
          <button className="adm-modal-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="adm-modal-form">
          <div className="adm-modal-body">
            <div className="adm-form-grid">
              <div className="adm-form-field full-width">
                <label>Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advanced Java Bootcamp"
                  value={formData.title}
                  onChange={e => handleChange("title", e.target.value)} {...FIELD_RULES.title}
                />
              </div>

              <div className="adm-form-field">
                <label>Lead Instructor *</label>
                <select
                  required
                  value={formData.instructor_id || ""}
                  onChange={e => handleChange("instructor_id", e.target.value)}
                >
                  <option value="" disabled>
                    {options.length ? "Select an instructor" : "No instructors yet: add one first"}
                  </option>
                  {options.map(i => (
                    <option key={i.id} value={i.id}>{i.name} ({i.email})</option>
                  ))}
                </select>
              </div>

              <div className="adm-form-field">
                <label>Organization / Academy *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tech Academy"
                  value={formData.organization}
                  onChange={e => handleChange("organization", e.target.value)} {...FIELD_RULES.orgName}
                />
              </div>

              <div className="adm-form-field">
                <label>Category *</label>
                <select
                  value={formData.category}
                  onChange={e => handleChange("category", e.target.value)}
                >
                  {categories.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div className="adm-form-field">
                <label>Publication Status</label>
                <select
                  value={formData.status}
                  onChange={e => handleChange("status", e.target.value)}
                >
                  <option value="Published">Published</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </div>

              <div className="adm-form-field">
                <label>Course Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 12 Weeks"
                  value={formData.duration}
                  onChange={e => handleChange("duration", e.target.value)} {...FIELD_RULES.duration}
                />
              </div>

              <div className="adm-form-field">
                <label>Complexity Level</label>
                <select
                  value={formData.level}
                  onChange={e => handleChange("level", e.target.value)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="adm-form-field">
                <label>Retail Price</label>
                <input
                  type="text"
                  placeholder="e.g. ₹4,999"
                  value={formData.price}
                  onChange={e => handleChange("price", e.target.value)} {...FIELD_RULES.price}
                />
              </div>

              <div className="adm-form-field full-width">
                <label>Course Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide a brief summary of the course syllabus and learning outcomes..."
                  value={formData.description}
                  onChange={e => handleChange("description", e.target.value)}
                />
              </div>

              <div className="adm-form-field full-width">
                <label>Prerequisites</label>
                <input
                  type="text"
                  placeholder="e.g. Basic programming knowledge, OOP fundamentals"
                  value={formData.prerequisites}
                  onChange={e => handleChange("prerequisites", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="adm-modal-footer">
            <button type="button" className="adm-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="adm-btn-primary">
              {mode === "add" ? "Create Course" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
