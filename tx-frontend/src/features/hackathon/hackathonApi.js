/** The hackathon dashboard's data: submitted registrations from the `hackathon` table. */
import { apiRequest } from "../../shared/apiClient.js";
import { toTeam } from "./helpers/teamRows.js";

const BASE = "/hackathon/teams/";
const rowIds = new Map(); // registration ID -> database row

export async function getTeams() {
  const rows = await apiRequest(BASE);
  rows.forEach((row) => rowIds.set(row.registration_id, row.id));
  return rows.map(toTeam);
}

/** Teams that have been scored in a round, with that round's score and decision. */
const scoredIn = (round) => async () =>
  (await getTeams())
    .filter((team) => team.rounds[round])
    .map((team) => ({ ...team, Status: team.rounds[round].decision, Total: team.rounds[round].total }));

export const getRound1Teams = scoredIn(1);
export const getRound2Teams = scoredIn(2);
export const getRound3Teams = scoredIn(3);

async function save(registrationId, body, event) {
  if (!rowIds.has(registrationId)) await getTeams(); // not loaded yet in this visit
  if (!rowIds.has(registrationId)) throw new Error("This registration was not found.");
  await apiRequest(`${BASE}${rowIds.get(registrationId)}/`, { method: "PATCH", body });
  window.dispatchEvent(new CustomEvent(event, { detail: { registrationId } }));
}

export const saveAttendance = (registrationId, attendance) =>
  save(registrationId, { attendance }, "hackathon_attendance_changed");

export const saveVerified = (registrationId, verified) =>
  save(registrationId, { verified }, "hackathon_verification_changed");

const saveEvaluation = (round) => (registrationId, innovation, technical, presentation, total, comments, decision) =>
  save(
    registrationId,
    { [`round${round}`]: { innovation, technical, presentation, total, comments: comments || "", decision: decision || "" } },
    "hackathon_evaluation_changed",
  );

export const saveRound1Evaluation = saveEvaluation(1);
export const saveRound2Evaluation = saveEvaluation(2);
export const saveRound3Evaluation = saveEvaluation(3);
