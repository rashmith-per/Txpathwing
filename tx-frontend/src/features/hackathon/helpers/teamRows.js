/** A table row under the names the dashboard's field helpers look for. */
export function toTeam(row) {
  const isTeam = row.participant_type === "team";
  const person = isTeam ? row.lead : row.student;
  const rounds = { 1: row.round1, 2: row.round2, 3: row.round3 };
  const { skills = [], technologies = "" } = row.technology;

  return {
    "Registration ID": row.registration_id,
    lead: { fullName: person.fullName ?? "" },
    members: isTeam ? row.members : [{ ...person, name: person.fullName }],
    technology: [...skills, technologies].filter(Boolean).join(", "),
    "Project Title": row.idea.title ?? "",
    Challenge: row.challenge.category ?? "",
    Attendance: row.attendance,
    verified: row.verified,
    rounds,
    "Round 1 Status": row.round1?.decision ?? "",
    "Round 2 Status": row.round2?.decision ?? "",
    "Round 3 Status": row.round3?.decision ?? "",
  };
}
