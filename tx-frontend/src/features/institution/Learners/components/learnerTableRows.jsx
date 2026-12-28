import { Eye, Edit2, Trash2 } from "lucide-react";
import StatusTag from "../../Layout/StatusTag.jsx";

export const buildLearnerRows = (learnersList, { onView, onEdit, onDelete }) => learnersList.map((learner) => ({
  key: learner.id || learner.learnerId,
  cells: [
    <span className="learner-id-badge">{learner.learnerId}</span>,
    <div className="person-cell">
      <strong>{learner.fullName || learner.name}</strong>
      <small>{learner.email}</small>
    </div>,
    learner.department,
    learner.course || learner.programme,
    learner.batch,
    <div className="table-progress">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${learner.progress || 0}%` }} />
      </div>
      <span>{learner.progress || 0}%</span>
    </div>,
    <StatusTag>{learner.learningStatus || learner.status || "On track"}</StatusTag>,
    <div className="learner-row-actions">
      <button
        type="button"
        className="learner-action-btn"
        title="View profile"
        onClick={() => onView(learner)}
        aria-label={`View ${learner.fullName}`}
      >
        <Eye size={13} />
      </button>
      <button
        type="button"
        className="learner-action-btn"
        title="Edit learner"
        onClick={() => onEdit(learner)}
        aria-label={`Edit ${learner.fullName}`}
      >
        <Edit2 size={13} />
      </button>
      <button
        type="button"
        className="learner-action-btn btn-delete"
        title="Delete learner"
        onClick={() => onDelete(learner)}
        aria-label={`Delete ${learner.fullName}`}
      >
        <Trash2 size={13} />
      </button>
    </div>
  ]
}));
