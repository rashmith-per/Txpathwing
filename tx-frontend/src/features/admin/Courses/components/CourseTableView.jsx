import React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { CourseBanner } from "../CourseBanners";

export function CourseTableView({
  courses,
  onSelect,
  onSelectCourse,
  onEdit,
  onEditCourse,
  onDelete,
  onDeleteCourse
}) {
  const handleSelect = onSelect || onSelectCourse;
  const handleEdit = onEdit || onEditCourse;
  const handleDelete = onDelete || onDeleteCourse;

  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Category</th>
            <th>Instructor & Organization</th>
            <th>Duration</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr
              key={course.id}
              className="adm-table-row"
              onClick={() => handleSelect && handleSelect(course)}
            >
              <td>
                <div className="adm-table-cell-course">
                  <div className="adm-table-thumb">
                    <CourseBanner
                      title={course.title}
                      category={course.category}
                    />
                  </div>
                  <div>
                    <strong>{course.title}</strong>
                    <div className="adm-table-sub">{course.level}</div>
                  </div>
                </div>
              </td>
              <td>{course.category}</td>
              <td>
                <strong>{course.instructor}</strong>
                <div className="adm-table-sub">{course.organization}</div>
              </td>
              <td>{course.duration}</td>
              <td>
                <div className={`adm-card-badge status-${(course.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                  <span className="adm-badge-dot" />
                  <span>{course.status}</span>
                </div>
              </td>
              <td>
                <div className="adm-table-actions">
                  <button
                    type="button"
                    className="adm-view-btn adm-view-btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (handleSelect) handleSelect(course);
                    }}
                    title="View details"
                  >
                    <Eye size={13} />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    className="adm-table-action-icon edit"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (handleEdit) handleEdit(course);
                    }}
                    title="Edit course"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-table-action-icon delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (handleDelete) handleDelete(course);
                    }}
                    title="Delete course"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
