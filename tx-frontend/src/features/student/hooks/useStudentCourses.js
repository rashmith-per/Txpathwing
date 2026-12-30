import { useState, useMemo } from "react";
import { useEnrollments } from "../../../shared/cart/enrollments.js";

export function useStudentCourses() {
  const { data } = useEnrollments();
  const enrollments = useMemo(
    () =>
      (data ?? []).map((course) => ({
        ...course,
        id: course.course_id,
        courseId: course.course_id,
        courseCode: course.category || "Course",
      })),
    [data],
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEnrollments = useMemo(
    () => enrollments.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase())),
    [enrollments, searchQuery],
  );

  return {
    enrollments,
    filteredEnrollments,
    searchQuery,
    setSearchQuery,
  };
}
