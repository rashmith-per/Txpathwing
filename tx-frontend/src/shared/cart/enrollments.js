/** A student's courses, kept by the server. */
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../apiClient.js";

const CHANGED = "enrollmentChanged";

export const announceEnrollment = () => window.dispatchEvent(new Event(CHANGED));

export async function enrollFree(courseId) {
  await apiRequest("/student/enrollments/", { method: "POST", body: { course_id: courseId } });
  announceEnrollment();
}

/** `data` is null while loading, and stays empty for anyone who is not a signed-in student. */
export function useEnrollments(isStudent = true) {
  const [state, setState] = useState({ data: isStudent ? null : [], error: "" });

  const load = useCallback(() => {
    if (!isStudent) return;
    apiRequest("/student/enrollments/")
      .then((data) => setState({ data, error: "" }))
      .catch((error) => setState({ data: [], error: error.message }));
  }, [isStudent]);

  useEffect(() => {
    load();
    window.addEventListener(CHANGED, load);
    return () => window.removeEventListener(CHANGED, load);
  }, [load]);

  return state;
}
