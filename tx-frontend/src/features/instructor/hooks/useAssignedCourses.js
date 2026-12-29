import { useEffect, useState } from "react";
import { apiRequest } from "../../../shared/apiClient.js";

const REFRESH_MS = 15000;

/** The server returns only the courses assigned to the signed-in instructor. */
export function useAssignedCourses() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    // A failed refresh keeps what is already on screen; the next one retries.
    const load = () => apiRequest("/courses/").then(setCourses).catch(() => {});
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return courses;
}
