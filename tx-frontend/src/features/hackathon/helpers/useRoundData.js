import { useEffect, useState } from "react";
import { getTeams } from "../hackathonData";
import { getRegistrationId } from "./teamFieldHelpers";
import { buildMergedRoundList } from "./roundMergeHelper";

export const useRoundData = (roundNum, saveEvaluationApi) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [evaluationOpen, setEvaluationOpen] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const mergedList = buildMergedRoundList(roundNum, await getTeams());
      setTeams(mergedList);
    } catch (err) {
      console.error(err);
      setError(err.message || `Unable to load Round ${roundNum} teams`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleAttendanceChange = () => loadData();
    const handleEvalChange = () => loadData();
    window.addEventListener("hackathon_attendance_changed", handleAttendanceChange);
    window.addEventListener("hackathon_evaluation_changed", handleEvalChange);
    return () => {
      window.removeEventListener("hackathon_attendance_changed", handleAttendanceChange);
      window.removeEventListener("hackathon_evaluation_changed", handleEvalChange);
    };
  }, []);

  const handleOpenEvaluation = (team) => {
    setSelectedTeam(team);
    setEvaluationOpen(true);
  };

  const handleCloseEvaluation = () => {
    setEvaluationOpen(false);
    setSelectedTeam(null);
  };

  const handleReviewSubmit = async (data) => {
    if (!selectedTeam) return;
    const regId = getRegistrationId(selectedTeam);
    if (!regId) return;

    try {
      await saveEvaluationApi(
        regId,
        data.innovation,
        data.technical,
        data.presentation,
        data.total,
        data.comments,
        data.decision
      );
      handleCloseEvaluation();
    } catch (err) {
      alert(err.message || `Failed to save the Round ${roundNum} evaluation.`);
    }
  };

  return {
    teams,
    loading,
    error,
    selectedTeam,
    evaluationOpen,
    loadData,
    handleOpenEvaluation,
    handleCloseEvaluation,
    handleReviewSubmit
  };
};
