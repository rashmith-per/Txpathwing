import React from "react";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function ContinueLearning({ enrollments = [], onOpenDetails }) {
  return (
    <section className="dash-card-section continue-learning-section">
      <div className="section-head-row">
        <div className="section-title-wrap">
          <h3>Your Courses</h3>
          <p>Courses you have joined or bought</p>
        </div>
      </div>

      <div className="continue-courses-list">
        {enrollments.length === 0 ? (
          <div className="empty-enrollments-box">
            <BookOpen size={40} color="#94a3b8" />
            <h4>No courses found</h4>
            <p>No enrolled courses yet, or none match your search. Explore the available courses.</p>
            <Link to="/student/explore" className="empty-browse-btn">
              Explore Courses
            </Link>
          </div>
        ) : (
          enrollments.map((course) => (
            <div key={course.courseId || course.title} className="continue-course-card">
              <div className="course-card-top">
                <span className="course-code-pill">{course.courseCode}</span>
              </div>
              <h4 className="course-card-title">{course.title}</h4>
              {course.courseId && (
                <div className="course-card-actions">
                  <button type="button" className="course-resume-btn" onClick={() => onOpenDetails(course)}>
                    <span>View course</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
