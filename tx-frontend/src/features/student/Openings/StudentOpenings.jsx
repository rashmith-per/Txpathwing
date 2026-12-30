import { useEffect, useState } from "react";
import { appliedOpenings, useLiveOpenings } from "../../../shared/openings/openingsApi.js";
import OpenPositions from "../../marketing/pages/Careers/OpenPositions";
import { ApplyDialog } from "./ApplyDialog.jsx";

/** The admin's openings, with the same cards as the Careers page. */
export default function StudentOpenings({ onNotice }) {
  const { jobs, error } = useLiveOpenings();
  const [department, setDepartment] = useState("All");
  const [applied, setApplied] = useState([]);
  const [applyingTo, setApplyingTo] = useState(null);

  useEffect(() => {
    appliedOpenings().then(setApplied).catch((failure) => onNotice(failure.message));
  }, [onNotice]);

  const finish = (job) => {
    setApplied((previous) => [...previous, job.id]);
    setApplyingTo(null);
    onNotice(`Your application for ${job.title} has been sent.`);
  };

  return (
    <>
      <OpenPositions
        jobs={(jobs ?? []).map((job) => ({ ...job, applied: applied.includes(job.id) }))}
        status={jobs === null ? error || "Loading openings..." : ""}
        selectedDepartment={department}
        setSelectedDepartment={setDepartment}
        onApplyJob={setApplyingTo}
      />
      {applyingTo && <ApplyDialog job={applyingTo} onClose={() => setApplyingTo(null)} onApplied={finish} />}
    </>
  );
}
