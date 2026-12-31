import React from "react";
import { saveRound2Evaluation } from "./hackathonData";
import { useRoundData } from "./dashboardHelpers";
import RoundView from "./RoundView";
import "./Round2.css";

const Round2 = () => {
  const dataHook = useRoundData(2, saveRound2Evaluation);
  return <RoundView roundNum={2} title="Round 2 Evaluation" subtitle="Evaluate qualified teams for Round 2" dataHook={dataHook} />;
};

export default Round2;