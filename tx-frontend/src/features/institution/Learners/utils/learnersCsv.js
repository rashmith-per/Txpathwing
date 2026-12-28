import { downloadCsv } from "../../utils.js";

const cleanCell = (cell) => cell.trim().replace(/^"|"$/g, "");

/** Turns CSV text into row objects. Returns an `error` message instead when nothing is importable. */
export function parseLearnerCsv(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { error: "CSV file must contain a header and at least one row." };
  }

  const headers = lines[0].split(",").map(cleanCell);
  const records = lines
    .slice(1)
    .map((line) => {
      const cells = line.split(",").map(cleanCell);
      return Object.fromEntries(headers.map((header, index) => [header, cells[index] || ""]));
    })
    .filter((row) => row.fullName || row.name || row.Name);

  return records.length === 0 ? { error: "No valid learner rows found in CSV." } : { records };
}

export function exportLearnersCsv(learnersList) {
  const headers = ["Learner ID", "Full Name", "Email", "Phone", "Department", "Course", "Batch", "Progress", "Status"];
  const rows = learnersList.map((l) => [
    l.learnerId,
    l.fullName || l.name,
    l.email,
    l.phone || "",
    l.department,
    l.course || l.programme,
    l.batch,
    `${l.progress || 0}%`,
    l.learningStatus || l.status
  ]);

  downloadCsv(`learners-directory-${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows]);
}
