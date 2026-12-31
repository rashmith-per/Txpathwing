import React, { useEffect, useState } from "react";
import { RefreshCw, XCircle } from "lucide-react";
import {
  getTeams,
  saveAttendance
} from "./hackathonData";
import {
  getRegistrationId,
  isPresent,
  isAbsent,
  getRoundStatus
} from "./dashboardHelpers";
import { OverviewStats } from "./components/OverviewStats";
import { OverviewTeamsTable } from "./components/OverviewTeamsTable";
import "./Overview.css";

const Overview = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError("");

      setTeams(await getTeams());
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const handleDataChange = () => loadAllData();
    window.addEventListener("hackathon_attendance_changed", handleDataChange);
    window.addEventListener("hackathon_evaluation_changed", handleDataChange);
    return () => {
      window.removeEventListener("hackathon_attendance_changed", handleDataChange);
      window.removeEventListener("hackathon_evaluation_changed", handleDataChange);
    };
  }, []);

  const handleMarkPresent = async (team) => {
    const regId = getRegistrationId(team);
    if (!regId) return alert("Registration ID missing for team.");

    try {
      setProcessingId(regId);
      await saveAttendance(regId, "Present");
      loadAllData();
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to mark attendance.");
    } finally {
      setProcessingId(null);
    }
  };

  const statusIn = (round) => (team) => {
    const { type } = getRoundStatus(team, round);
    if (type === "qualified") return round === 3 ? "Finalist" : "Qualified";
    if (type === "eliminated") return "Eliminated";
    if (round === 1) return "Pending";
    return getRoundStatus(team, round - 1).type === "qualified" ? "Pending" : "\u2014";
  };
  const getR1Status = statusIn(1);
  const getR2Status = statusIn(2);
  const getR3Status = statusIn(3);

  const total = teams.length;
  const present = teams.filter(isPresent).length;
  const absent = teams.filter(isAbsent).length;
  const pending = Math.max(total - present - absent, 0);

  const round1Qualified = teams.filter((t) => getR1Status(t) === "Qualified").length;
  const round2Qualified = teams.filter((t) => getR2Status(t) === "Qualified").length;
  const round3Finalists = teams.filter((t) => getR3Status(t) === "Finalist").length;

  const recentTeams = teams.slice(0, 15);

  if (loading) {
    return (
      <div className="overview-page">
        <div className="overview-loading">
          <RefreshCw className="overview-spin" size={32} />
          <h3>Loading Dashboard</h3>
          <p>Fetching hackathon data across Round 1, 2, and 3...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="overview-page">
        <div className="overview-error">
          <XCircle size={45} />
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>
          <button onClick={loadAllData}>
            <RefreshCw size={17} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overview-page">
      <div className="overview-header">
        <div>
          <p className="overview-eyebrow">HACKATHON OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="overview-description">
            Monitor team registration, attendance, and evaluation progress across Round 1, Round 2, and Round 3.
          </p>
        </div>
        <button className="overview-refresh" onClick={loadAllData}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <OverviewStats
        total={total}
        present={present}
        absent={absent}
        pending={pending}
        round1Qualified={round1Qualified}
        round2Qualified={round2Qualified}
        round3Finalists={round3Finalists}
      />

      <OverviewTeamsTable
        recentTeams={recentTeams}
        total={total}
        processingId={processingId}
        isTeamPresent={isPresent}
        isTeamAbsent={isAbsent}
        getR1Status={getR1Status}
        getR2Status={getR2Status}
        getR3Status={getR3Status}
        handleMarkPresent={handleMarkPresent}
      />
    </div>
  );
};

export default Overview;
