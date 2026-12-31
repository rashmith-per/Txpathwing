import { useState } from "react";
import { NONE } from "../../../shared/offline.js";
import OpenPositions from "../../marketing/pages/Careers/OpenPositions";
import { ApplyDialog } from "./ApplyDialog.jsx";

/** Job openings, with the same cards as the Careers page. */
export default function StudentOpenings() {
  const [department, setDepartment] = useState("All");
  const [applyingTo, setApplyingTo] = useState(null);

  return (
    <>
      <OpenPositions
        jobs={NONE}
        status=""
        selectedDepartment={department}
        setSelectedDepartment={setDepartment}
        onApplyJob={setApplyingTo}
      />
      {applyingTo && <ApplyDialog job={applyingTo} onClose={() => setApplyingTo(null)} />}
    </>
  );
}
