import { INTERNSHIP_PROGRAMS } from "../../../shared/internships/programs.js";
import { ApplicantsTable, onDay } from "../common/ApplicantsTable";

const COLUMNS = [
  ["Program", (row) => row.program],
  ["Applied", (row) => onDay(row.applied_at)],
];

export function InternshipApplications({ setNotice }) {
  return (
    <ApplicantsTable
      path="/internships/applications/"
      title="Applications"
      columns={COLUMNS}
      filterBy="program"
      filterLabel="Program"
      options={INTERNSHIP_PROGRAMS.map(([, title]) => title)}
      searchHint="Search by student, college or program..."
      setNotice={setNotice}
    />
  );
}
