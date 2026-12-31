import React from "react";
import { Calendar } from "lucide-react";
import { NONE } from "../../../../shared/offline.js";

export default function ComingUpSection() {
  const courses = NONE;

  return (
    <section className="dash-card-section">
      <div className="section-head-row">
        <div className="section-title-wrap">
          <h3>Coming Up</h3>
          <p>Upcoming courses</p>
        </div>
      </div>

      <div className="events-timeline-list">
        {courses.length === 0 && <p>No upcoming courses yet.</p>}
        {courses.map((course) => (
          <div key={course.id} className="event-timeline-item">
            <div className="event-icon-badge" style={{ background: "#f5f3ff", color: "#7c3aed" }}>
              <Calendar size={16} />
            </div>
            <div className="event-details">
              <h5 className="event-title">{course.title}</h5>
              <div className="event-date-row">
                <span>{[course.category, course.level, course.duration].filter(Boolean).join(" • ")}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
