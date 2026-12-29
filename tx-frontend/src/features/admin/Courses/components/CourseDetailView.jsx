import React from "react";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { DetailField, InlineDetailView } from "../../common/DetailSection";

export function CourseDetailView({
  course,
  onBack,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish
}) {
  if (!course) return null;

  return (
    <InlineDetailView
      title={course.title}
      subtitle={`${course.category} · ${course.organization}`}
      status={course.status}
      id={course.id}
      onBack={onBack}
      actions={
        <>
          <button className="secondary btn-sm" onClick={() => onEdit(course)}>
            <Pencil size={14} /> Edit Course
          </button>
          <button
            className="secondary btn-sm"
            style={{ color: "#dc2626", borderColor: "#fecaca" }}
            onClick={() => onDelete(course)}
          >
            <Trash2 size={14} /> Delete Course
          </button>
          {course.status !== "Published" ? (
            <button className="primary btn-sm" onClick={() => onPublish(course.id)}>
              <CheckCircle2 size={14} /> Approve & Publish Course
            </button>
          ) : (
            <button className="secondary btn-sm" onClick={() => onUnpublish(course.id)}>
              Unpublish to Upcoming
            </button>
          )}
        </>
      }
    >
      <div className="detail-grid">
        <div className="detail-col">
          <h3>Course Meta & Overview</h3>
          <div className="detail-fields-list">
            <DetailField label="Course Title" value={course.title} />
            <DetailField label="Lead Instructor" value={course.instructor} />
            <DetailField label="Host Organization" value={course.organization} />
            <DetailField label="Subject Domain" value={course.category} />
            <DetailField label="Complexity Level" value={course.level} />
            <DetailField label="Course Duration" value={course.duration} />
            <DetailField label="Retail Price" value={course.price} />
            <DetailField label="Status" value={course.status} />
            <DetailField label="Added On" value={new Date(course.created_at).toLocaleDateString("en-IN")} />
          </div>
        </div>

      </div>

      <div className="detail-section">
        <h3>Course Description & Learning Outcomes</h3>
        <p className="detail-prose">{course.description}</p>
        <DetailField label="Prerequisites" value={course.prerequisites} />
      </div>
    </InlineDetailView>
  );
}
