import React from "react";
import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { INTERNSHIP_PROGRAMS } from "../../../../shared/internships/programs.js";

export default function CareersTab() {
  return (
    <div className="careers-container">
      <div className="careers-header">
        <Briefcase size={24} color="#2563eb" />
        <div>
          <h2 className="careers-title">Career &amp; Placement Tracks</h2>
          <p className="careers-desc">Apply for an internship program.</p>
        </div>
      </div>
      {INTERNSHIP_PROGRAMS.map(([id, title]) => (
        <div key={id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "14px 0", borderTop: "1px solid #e2e8f0" }}>
          <strong>{title}</strong>
          <Link to={`/internship-application/${id}`} style={{ color: "#2563eb", fontWeight: 700 }}>
            Apply
          </Link>
        </div>
      ))}
    </div>
  );
}
