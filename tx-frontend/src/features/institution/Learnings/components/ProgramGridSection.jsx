import { BookOpen, CheckCircle2, Edit2, GraduationCap, Power, RefreshCw, Search, Trash2, Users } from "lucide-react";
import StatusTag from "../../Layout/StatusTag.jsx";
import { PROGRAM_CATEGORIES, PROGRAM_STATUSES } from "../learningsData.js";

export default function ProgramGridSection({
  filteredPrograms,
  localSearch,
  setLocalSearch,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  handleReset,
  handleToggleStatus,
  setSelectedProgramForDetails,
  setSelectedProgramForEdit,
  setSelectedProgramForDelete,
}) {
  return (
    <>
      {/* Programs toolbar */}
      <div className="panel" style={{ padding: "12px 18px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div className="filter-control" style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="Search programs, code, instructor..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            style={{ paddingLeft: "26px", minWidth: "220px", height: "30px", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "11px" }}
          />
          <Search size={13} style={{ position: "absolute", left: "8px", top: "8px", color: "var(--muted)" }} />
        </div>

        <div className="learner-toolbar-filters">
          <label className="filter-control">
            <span>Category</span>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option>All categories</option>
              {PROGRAM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label className="filter-control">
            <span>Status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option>All statuses</option>
              {PROGRAM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <button
            type="button"
            className="icon-button"
            title="Reset list"
            onClick={handleReset}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Programs Card Grid */}
      <div className="institution-course-grid">
        {filteredPrograms.map((course) => (
          <article className="panel institution-course-card" key={course.id || course.name}>
            <div className={`institution-course-accent institution-course-accent-${course.tone || "blue"}`}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <GraduationCap size={20} />
                <span>{course.category}</span>
              </div>
              <span className="course-code-badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff" }}>
                {course.code}
              </span>
            </div>

            <div className="institution-course-card-body">
              <div className="course-card-top-row">
                <StatusTag>{course.state || course.status}</StatusTag>
                <span style={{ fontSize: "11px", color: "var(--muted)" }}>{course.duration}</span>
              </div>

              <h2>{course.name || course.title}</h2>
              <p>Delivered by {course.instructor} · {course.department}</p>

              <div className="institution-course-meta">
                <span><Users size={14} />{course.learners || 0} enrolled</span>
                <span><CheckCircle2 size={14} />{course.completion || 0}% avg completion</span>
                <span><BookOpen size={14} />{course.modules?.length || 0} modules</span>
              </div>

              <div className="institution-course-progress">
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${course.completion || 0}%` }} />
                </div>
              </div>

              <div className="course-actions-footer">
                <button
                  className="institution-course-link"
                  type="button"
                  onClick={() => setSelectedProgramForDetails(course)}
                >
                  <BookOpen size={14} /> Manage Curriculum & Topics
                </button>

                <div className="card-btn-cluster">
                  <button
                    type="button"
                    className="learner-action-btn"
                    title={course.status === "Active" ? "Deactivate Program" : "Activate Program"}
                    onClick={() => handleToggleStatus(course.id)}
                  >
                    <Power size={13} color={course.status === "Active" ? "#16a34a" : "#94a3b8"} />
                  </button>
                  <button
                    type="button"
                    className="learner-action-btn"
                    title="Edit Program"
                    onClick={() => setSelectedProgramForEdit(course)}
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    className="learner-action-btn btn-delete"
                    title="Delete Program"
                    onClick={() => setSelectedProgramForDelete(course)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredPrograms.length === 0 && (
        <div className="panel table-empty" style={{ padding: "32px", textAlign: "center", color: "var(--muted)" }}>
          No learning programs match your search or filter.
        </div>
      )}
    </>
  );
}
