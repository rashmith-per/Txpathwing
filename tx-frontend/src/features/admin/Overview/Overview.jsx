import React from "react";
import "./Overview.css";
import { BookOpen, Calendar, CheckCircle2, GraduationCap } from "lucide-react";
import { Metric } from "../common/Metric";

export function Overview({ instructors, courses, events }) {
  const active = instructors.filter((i) => i.status === "Active").length;
  const published = courses.filter((c) => c.status === "Published").length;
  const open = events.filter((e) => e.status === "Registration open").length;

  return (
    <div className="metrics-grid four">
      <Metric label="INSTRUCTORS" value={String(instructors.length)} foot={`${active} active`} icon={GraduationCap} />
      <Metric label="COURSES" value={String(courses.length)} foot={`${published} published`} icon={BookOpen} />
      <Metric label="EVENTS" value={String(events.length)} foot={`${open} open for registration`} icon={Calendar} />
      <Metric
        label="REGISTRATIONS"
        value={events.reduce((sum, e) => sum + e.registrations, 0).toLocaleString("en-IN")}
        foot="Across all events"
        icon={CheckCircle2}
      />
    </div>
  );
}
