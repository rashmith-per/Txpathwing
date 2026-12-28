import { X, Plus, Layers, FolderOpen, Folder } from "lucide-react";
import { useCurriculumEditor } from "../hooks/useCurriculumEditor.js";
import CurriculumModuleItem from "./CurriculumModuleItem.jsx";

export default function ProgramDetailsModal({ isOpen, program, onClose, onRefresh, showMessage }) {
  const editor = useCurriculumEditor({ program, onRefresh, showMessage });
  const {
    modules,
    isAddingModule,
    setIsAddingModule,
    moduleTitle,
    setModuleTitle,
    moduleDesc,
    setModuleDesc,
    collapseAll,
    expandAll,
    handleAddModule,
  } = editor;

  if (!isOpen || !program) return null;

  return (
    <div className="staff-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="staff-modal-card" style={{ maxWidth: "820px" }} onClick={(e) => e.stopPropagation()}>
        {/* Banner Header */}
        <div className="staff-profile-banner">
          <button className="icon-button modal-close-btn profile-banner-close" type="button" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
          <div className="profile-banner-content">
            <div className="profile-banner-info">
              <div className="profile-banner-title-row">
                <h2>{program.name || program.title}</h2>
                <span className="course-code-badge">{program.code}</span>
              </div>
              <p className="profile-banner-role-line">
                <span>{program.category}</span>
                <span className="bullet-sep">•</span>
                <span>{program.department}</span>
                <span className="bullet-sep">•</span>
                <span>{program.duration}</span>
                <span className="bullet-sep">•</span>
                <span>Lead: {program.instructor}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body: Curriculum Management */}
        <div className="staff-modal-body" style={{ maxHeight: "65vh", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "var(--ink)" }}>Curriculum & Learning Modules</h3>
              <p style={{ margin: "2px 0 0", fontSize: "11px", color: "var(--muted)" }}>
                {modules.length} modules · {modules.reduce((acc, m) => acc + (m.topics?.length || 0), 0)} total topics
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {modules.length > 0 && (
                <>
                  <button
                    type="button"
                    className="secondary-action"
                    style={{ height: "30px", fontSize: "11px", padding: "0 9px" }}
                    onClick={expandAll}
                    title="Expand all modules"
                  >
                    <FolderOpen size={13} /> Expand All
                  </button>
                  <button
                    type="button"
                    className="secondary-action"
                    style={{ height: "30px", fontSize: "11px", padding: "0 9px" }}
                    onClick={collapseAll}
                    title="Collapse all modules"
                  >
                    <Folder size={13} /> Collapse All
                  </button>
                </>
              )}
              {!isAddingModule && (
                <button
                  type="button"
                  className="primary-action"
                  style={{ height: "30px", fontSize: "11px", padding: "0 12px" }}
                  onClick={() => setIsAddingModule(true)}
                >
                  <Plus size={14} /> Add Module
                </button>
              )}
            </div>
          </div>

          {/* Add Module Inline Form */}
          {isAddingModule && (
            <form onSubmit={handleAddModule} style={{ padding: "14px", background: "#f8fafc", borderRadius: "8px", border: "1px solid var(--line)", marginBottom: "16px" }}>
              <div style={{ fontWeight: 650, fontSize: "12px", marginBottom: "10px", color: "var(--ink)" }}>
                Add New Module
              </div>
              <div className="form-field">
                <input
                  type="text"
                  placeholder="Module Title (e.g. Frontend Architecture)"
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <input
                  type="text"
                  placeholder="Module Description (optional)"
                  value={moduleDesc}
                  onChange={(e) => setModuleDesc(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "10px" }}>
                <button type="button" className="secondary-action" onClick={() => setIsAddingModule(false)}>Cancel</button>
                <button type="submit" className="primary-action">Save Module</button>
              </div>
            </form>
          )}

          {/* List of Modules (Collapsible Accordions) */}
          {modules.map((mod, index) => (
            <CurriculumModuleItem key={mod.id} mod={mod} index={index} editor={editor} />
          ))}

          {modules.length === 0 && !isAddingModule && (
            <div style={{ textAlign: "center", padding: "32px", color: "var(--muted)" }}>
              <Layers size={28} style={{ margin: "0 auto 8px", opacity: 0.5 }} />
              <p>No modules created for this program yet.</p>
              <button type="button" className="primary-action" onClick={() => setIsAddingModule(true)}>
                Add First Module
              </button>
            </div>
          )}
        </div>

        <div className="staff-modal-footer">
          <button type="button" className="secondary-action" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
