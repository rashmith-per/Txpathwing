/** Job openings posted by the admin, read from the database. */
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../apiClient.js";

const REFRESH_MS = 10000;

/** API opening -> the shape the job card and details render. */
const toJob = (row) => ({ ...row, employmentType: row.employment_type, aboutRole: row.about_role });

/** Re-read every few seconds. `jobs` is null until the first answer. */
export function useLiveOpenings() {
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () =>
      apiRequest("/openings/")
        .then((rows) => {
          setJobs(rows.map(toJob));
          setError("");
        })
        .catch((failure) => setError(failure.message)),
    [],
  );

  useEffect(() => {
    reload();
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  return { jobs, error, reload };
}

export const postOpening = (opening) => apiRequest("/openings/", { method: "POST", body: opening });
export const removeOpening = (id) => apiRequest(`/openings/${id}/`, { method: "DELETE" });
export function applyForOpening(id, resume) {
  const body = new FormData();
  body.append("resume", resume);
  return apiRequest(`/student/openings/${id}/apply/`, { method: "POST", body });
}
export const applicationResume = (id) => apiRequest(`/openings/applications/${id}/resume/`);
export const appliedOpenings = () => apiRequest("/student/openings/applied/");
export const jobApplications = () => apiRequest("/openings/applications/");
