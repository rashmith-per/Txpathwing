import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { useEnrollments } from "../../../shared/cart/enrollments.js";
import "./MyCourses.css";

/** The courses the student has joined or bought. */
export default function MyCourses({ onOpenCourseDetails }) {
  const { data, error } = useEnrollments();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const enrollments = data ?? [];
  const categories = ["All", ...new Set(enrollments.map((course) => course.category).filter(Boolean))];
  const filtered = enrollments.filter(
    (course) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (categoryFilter === "All" || course.category === categoryFilter),
  );

  return (
    <div className="my-courses-container">
      <div className="my-courses-header">
        <div className="my-courses-header-titles">
          <h2 className="my-courses-title">My Enrolled Courses</h2>
          <p className="my-courses-subtitle">Every course you have joined or bought.</p>
        </div>
        <Link to="/student/explore" className="my-courses-explore-btn">
          Explore Courses <ArrowRight size={16} />
        </Link>
      </div>

      <div className="my-courses-filter-bar">
        <div className="my-courses-search-wrap">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            className="my-courses-search-input"
            placeholder="Search by course title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="my-courses-category-pills">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`my-courses-cat-btn ${categoryFilter === category ? "active" : ""}`}
              onClick={() => setCategoryFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="my-courses-empty-card">
          <BookOpen size={48} className="my-courses-empty-icon" />
          <h3 className="my-courses-empty-title">{data === null ? "Loading your courses..." : "No courses found"}</h3>
          <p className="my-courses-empty-desc">
            {error ||
              (enrollments.length === 0
                ? "You haven't enrolled in any courses yet. Browse the available courses."
                : "No courses matched your search criteria.")}
          </p>
          <Link to="/student/explore" className="my-courses-browse-link">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="my-courses-grid">
          {filtered.map((course) => (
            <div key={course.course_id || course.title} className="my-course-card">
              <div>
                <div className="my-course-top">
                  <span className="my-course-code-pill">{course.category || "Course"}</span>
                  <span className="my-course-status">Enrolled</span>
                </div>
                <h3 className="my-course-title">{course.title}</h3>
                {(course.instructor || course.level || course.duration) && (
                  <div className="my-course-module">
                    <BookOpen size={13} style={{ display: "inline", marginRight: "5px" }} />
                    {[course.instructor, course.level, course.duration].filter(Boolean).join(" \u00b7 ")}
                  </div>
                )}
              </div>
              {course.course_id && (
                <div className="my-course-actions">
                  <button type="button" className="my-course-resume-btn" onClick={() => onOpenCourseDetails(course)}>
                    View course
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
