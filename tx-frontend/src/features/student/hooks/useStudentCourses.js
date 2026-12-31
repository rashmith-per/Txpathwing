import { useState } from "react";
import { NONE } from "../../../shared/offline.js";

export function useStudentCourses() {
  const [searchQuery, setSearchQuery] = useState("");

  return {
    enrollments: NONE,
    filteredEnrollments: NONE,
    searchQuery,
    setSearchQuery,
  };
}
