import React from "react";
import "./ReportsAnalytics.css";
import { Download } from "lucide-react";
import { Badge } from "../common/Badge";

const COLUMNS = [
  ["Course Title", "title"],
  ["Category", "category"],
  ["Organization", "organization"],
  ["Instructor", "instructor"],
  ["Status", "status"],
];
// Quoted, and never treated as a formula by spreadsheet programs.
const cell = (value) => `"${String(value ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export function Reports({ courses, setNotice }) {
  function handleExportCSV() {
    const rows = [COLUMNS.map(([label]) => label), ...courses.map((c) => COLUMNS.map(([, key]) => c[key]))];
    const csv = rows.map((row) => row.map(cell).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    link.download = "pathwing_course_report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice("Exported the course report as CSV.");
  }

  return (
    <section className="card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>Course Report</h2>
          <Badge>{courses.length} courses</Badge>
        </div>
        <button className="primary btn-sm" onClick={handleExportCSV} disabled={!courses.length}>
          <Download size={14} /> Export CSV
        </button>
      </div>
      {courses.length === 0 ? (
        <div className="empty">
          <p>No courses added yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{COLUMNS.map(([label]) => <th key={label}>{label}</th>)}</tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>{COLUMNS.map(([label, key]) => <td key={label}>{c[key]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
