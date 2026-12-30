"""What other contexts may hear about courses."""

from dataclasses import dataclass


@dataclass(frozen=True)
class CourseInstructorChanged:
    course_id: object
    instructor_name: str
