/** The hackathon dashboard's data. There is nowhere to keep registrations yet. */
import { NONE, notConnected } from "../../shared/offline.js";

export const getTeams = async () => NONE;
export const getRound1Teams = getTeams;
export const getRound2Teams = getTeams;
export const getRound3Teams = getTeams;

export const saveAttendance = notConnected;
export const saveVerified = notConnected;
export const saveRound1Evaluation = notConnected;
export const saveRound2Evaluation = notConnected;
export const saveRound3Evaluation = notConnected;
