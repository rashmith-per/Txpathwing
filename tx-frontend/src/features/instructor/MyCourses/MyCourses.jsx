import { useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { IconButton } from "../common/ActionButton.jsx";
import { Badge } from "../common/Badge";
import "./MyCourses.css";

const FILTERS = ["All", "Published", "Ongoing", "Upcoming"];
const matches = (course, filter) => filter === "All" || course.status === filter;

/** Courses are created by an admin and assigned here; instructors only view them. */
export function MyCourses({ courses = [] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const query = search.trim().toLowerCase();
  const shown = courses.filter(
    (c) => matches(c, filter) && `${c.title} ${c.organization} ${c.category}`.toLowerCase().includes(query),
  );

  return (
    <div className="inst-mc-container">
      <div className="inst-mc-header">
        <div className="inst-mc-title-wrap">
          <div className="breadcrumb-nav">
            <span>TX Pathwing</span>
            <span className="separator">/</span>
            <span>Instructor</span>
            <span className="separator">/</span>
            <strong className="current">My Courses</strong>
          </div>
          <h1 className="inst-mc-title">My Courses</h1>
          <p className="inst-mc-subtitle">Courses an admin has assigned to you.</p>
        </div>
      </div>

      <div className="inst-mc-stats-grid">
        <div className="inst-mc-stat-card">
          <div className="inst-mc-stat-icon"><BookOpen size={20} /></div>
          <div className="inst-mc-stat-info">
            <strong>{courses.filter((c) => matches(c, "All")).length}</strong>
            <small>Assigned Courses</small>
          </div>
        </div>
      </div>

      <div className="inst-mc-filter-row">
        <div className="inst-mc-search-box">
          <Search size={16} className="inst-mc-search-icon" />
          <input
            type="text"
            className="inst-mc-search-input"
            placeholder="Search courses by title, organization, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <IconButton icon={X} size="xs" variant="ghost" onClick={() => setSearch("")} tooltip="Clear search" ariaLabel="Clear search input" />
          )}
        </div>
        <div className="inst-mc-filter-chips">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              className={`inst-mc-chip ${filter === name ? "active" : ""}`}
              onClick={() => setFilter(name)}
            >
              {name === "All" ? "All Courses" : name}
              <span className="inst-mc-chip-count">{courses.filter((c) => matches(c, name)).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="inst-mc-grid">
        {shown.length === 0 ? (
          <div className="inst-mc-empty-state">
            <BookOpen size={36} className="text-muted" />
            <h3>{courses.length ? "No matching courses" : "No courses assigned yet"}</h3>
            <p>Courses appear here once an admin assigns them to you.</p>
          </div>
        ) : (
          shown.map((c) => (
            <article key={c.id} className="inst-mc-card">
              <div className="inst-mc-card-head">
                <span className="inst-mc-code-tag">{c.organization}</span>
                <Badge tone={c.status === "Published" ? "success" : "neutral"}>{c.status}</Badge>
              </div>
              <h3 className="inst-mc-course-title">{c.title}</h3>
              <span className="inst-mc-course-subtitle">{[c.category, c.level, c.duration].filter(Boolean).join(" · ")}</span>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default MyCourses;
