import React from "react";
import { saveRound3Evaluation } from "./hackathonData";
import { useRoundData } from "./dashboardHelpers";
import RoundView from "./RoundView";
import "./Round3.css";

const Round3 = () => {
  const dataHook = useRoundData(3, saveRound3Evaluation);
  return <RoundView roundNum={3} title="Round 3 Evaluation" subtitle="Evaluate final qualified teams for Round 3" dataHook={dataHook} />;
};

export default Round3;