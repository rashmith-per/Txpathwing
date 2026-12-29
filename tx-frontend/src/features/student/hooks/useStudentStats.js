import { useMemo } from "react";

export function useStudentStats(enrollments = []) {
  return useMemo(() => {
    const activeCoursesCount = enrollments.length;
    const streakDays = 0; // not tracked yet
    const learningHours = 0; // not tracked yet

    return {
      activeCoursesCount,
      streakDays,
      learningHours,
    };
  }, [enrollments]);
}
