import { getTeamLead, getProjectTitle, getTechnology } from "./teamFieldHelpers";
import { isPresent, getRoundStatus } from "./teamStatusHelpers";

/** Round 1 judges the teams marked present; each later round, those who qualified in the one before. */
export function buildMergedRoundList(roundNum, teams) {
  const enters = (team) =>
    roundNum === 1 ? isPresent(team) : getRoundStatus(team, roundNum - 1).type === "qualified";

  return teams.filter(enters).map((team) => ({
    ...team,
    Total: team.rounds[roundNum]?.total,
    _computedLead: getTeamLead(team),
    _computedProject: getProjectTitle(team),
    _computedTech: getTechnology(team),
  }));
}
