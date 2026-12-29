import React from "react";
import { Briefcase } from "lucide-react";

export default function CareersTab() {
  return (
    <div className="careers-container">
      <div className="careers-header">
        <Briefcase size={24} color="#2563eb" />
        <div>
          <h2 className="careers-title">Career &amp; Placement Tracks</h2>
          <p className="careers-desc">No openings yet.</p>
        </div>
      </div>
    </div>
  );
}
