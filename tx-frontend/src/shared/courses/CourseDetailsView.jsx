import React from "react";
import { ArrowLeft } from "lucide-react";
import { usePublicCourse } from "./publicCourses.js";
import CourseActions from "../cart/CourseActions.jsx";
import "./courses.css";

export default function CourseDetailsView({ courseId, onBack, onSignIn }) {
  const { data: course, error } = usePublicCourse(courseId);

  const back = (
    <button type="button" className="course-view-back" onClick={onBack}>
      <ArrowLeft size={15} /> All courses
    </button>
  );

  if (!course) {
    return (
      <div className="course-view">
        {back}
        <p className="course-view-note">{error ? "This course could not be found." : "Loading course..."}</p>
      </div>
    );
  }

  const facts = [
    ["Instructor", course.instructor],
    ["Organization", course.organization],
    ["Level", course.level],
    ["Duration", course.duration],
    ["Status", course.status],
  ].filter(([, value]) => value);

  return (
    <div className="course-view">
      {back}
      <header className="course-view-hero">
        {course.category && <span className="course-view-pill">{course.category}</span>}
        <h1>{course.title}</h1>
        {course.price && <strong className="course-view-price">{course.price}</strong>}
      </header>

      <CourseActions course={course} onSignIn={onSignIn} />

      <dl className="course-view-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section className="course-view-section">
        <h2>About this course</h2>
        <p>{course.description || "No description has been added yet."}</p>
      </section>

      {course.prerequisites && (
        <section className="course-view-section">
          <h2>Prerequisites</h2>
          <p>{course.prerequisites}</p>
        </section>
      )}
    </div>
  );
}
