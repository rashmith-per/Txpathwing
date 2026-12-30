import { ApplicantsTable, onDay } from "../common/ApplicantsTable";

const COLUMNS = [
  ["Event", (row) => row.event_title],
  ["Type", (row) => row.type],
  ["Registered", (row) => onDay(row.registered_at)],
];

/** Students who signed up for workshops, bootcamps, webinars and industrial training. */
export function EventRegistrations({ setNotice }) {
  return (
    <ApplicantsTable
      path="/events/registrations/"
      title="Registrations"
      columns={COLUMNS}
      filterBy="type"
      filterLabel="Type"
      options={["Workshop", "Bootcamp", "Webinar", "Industrial Training"]}
      searchHint="Search by student, college or event..."
      setNotice={setNotice}
    />
  );
}
