import { BookOpen, RefreshCw } from "lucide-react";
import StatusTag from "../../Layout/StatusTag.jsx";
import DataTable from "../../Layout/DataTable.jsx";
import { BATCHES } from "../learningsData.js";

// Enrollment table rows
const buildEnrollmentRows = (enrollments, onOpenProgress) => enrollments.map((enr) => ({
  key: enr.id,
  cells: [
    <div className="person-cell" key="person">
      <strong>{enr.learnerName}</strong>
      <small>{enr.learnerEmail}</small>
    </div>,
    enr.programTitle,
    enr.batch,
    <span key="comp" style={{ fontWeight: 650, color: "#166534" }}>{enr.completedModules || 0} modules</span>,
    <span key="rem" style={{ color: "var(--muted)" }}>{enr.remainingModules || 0} modules</span>,
    <div className="table-progress" key="prog">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${enr.progressPercentage || 0}%` }} />
      </div>
      <span>{enr.progressPercentage || 0}%</span>
    </div>,
    <StatusTag key="status">{enr.status}</StatusTag>,
    <button
      key="btn"
      type="button"
      className="secondary-action"
      style={{ height: "28px", fontSize: "11px", padding: "0 8px" }}
      onClick={() => onOpenProgress(enr)}
    >
      <BookOpen size={12} /> Progress & Topics
    </button>
  ]
}));

export default function EnrollmentTableSection({
  programsList,
  filteredEnrollments,
  programFilter,
  setProgramFilter,
  batchFilter,
  setBatchFilter,
  handleReset,
  setSelectedEnrollmentForProgress,
}) {
  return (
    <section className="panel page-panel">
      <div className="table-toolbar">
        <div>
          <h2>Learner enrollments & progress tracking</h2>
          <p>Tracking progress calculated from verified topic and module completion.</p>
        </div>

        <div className="learner-toolbar-filters">
          <label className="filter-control">
            <span>Program</span>
            <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)}>
              <option>All programs</option>
              {programsList.map((p) => <option key={p.id} value={p.id}>{p.name || p.title}</option>)}
            </select>
          </label>

          <label className="filter-control">
            <span>Batch</span>
            <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
              <option>All batches</option>
              {BATCHES.map((b) => <option key={b} value={b}>{b}</option>)}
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

      <DataTable
        columns={[
          "LEARNER",
          "PROGRAMME",
          "BATCH",
          "COMPLETED",
          "REMAINING",
          "PROGRESS",
          "STATUS",
          "ACTIONS"
        ]}
        rows={buildEnrollmentRows(filteredEnrollments, setSelectedEnrollmentForProgress)}
      />

      {filteredEnrollments.length === 0 && (
        <div className="panel table-empty" style={{ padding: "32px", textAlign: "center", color: "var(--muted)" }}>
          No enrollments found matching the criteria. Click "Enroll Learner" to register a learner into a program.
        </div>
      )}
    </section>
  );
}
