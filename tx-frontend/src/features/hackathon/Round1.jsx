import React from "react";
import { saveRound1Evaluation } from "./hackathonData";
import { useRoundData } from "./dashboardHelpers";
import RoundView from "./RoundView";
import "./Round1.css";

const Round1 = () => {
  const dataHook = useRoundData(1, saveRound1Evaluation);
  return <RoundView roundNum={1} title="Round 1 Evaluation" subtitle="Evaluate qualified teams for Round 1" dataHook={dataHook} />;
};

export default Round1;