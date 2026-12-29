import React, { useState } from "react";
import { usePublicCourses } from "../../../shared/courses/publicCourses.js";
import { COURSE_CATEGORIES } from "../../../shared/courses/courseCategories.js";
import CourseDetailsView from "../../../shared/courses/CourseDetailsView.jsx";
import "./ExploreCourses.css";

export default function ExploreCourses({ courseId, searchQuery = "", onOpen, onBack }) {
  const { data, error } = usePublicCourses();
  const [category, setCategory] = useState("All");

  if (courseId) return <CourseDetailsView courseId={courseId} onBack={onBack} />;

  const query = searchQuery.trim().toLowerCase();
  const shown = (data ?? []).filter(
    (c) => (category === "All" || c.category === category) && c.title.toLowerCase().includes(query),
  );

  return (
    <div className="explore">
      <h1>Explore Courses</h1>
      <div className="explore-chips">
        {["All", ...COURSE_CATEGORIES].map((name) => (
          <button key={name} type="button" className={category === name ? "active" : ""} onClick={() => setCategory(name)}>
            {name}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="explore-note">{error || (data === null ? "Loading courses..." : "No courses found.")}</p>
      )}

      <div className="explore-grid">
        {shown.map((course) => (
          <article key={course.id} className="explore-card">
            <span className="explore-tag">{course.category || "Course"}</span>
            <h3>{course.title}</h3>
            <p>{[course.instructor, course.level, course.duration].filter(Boolean).join(" · ")}</p>
            <div className="explore-foot">
              <strong>{course.price}</strong>
              <button type="button" onClick={() => onOpen(course.id)}>View Details</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
