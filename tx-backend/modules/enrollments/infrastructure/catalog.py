"""Courses, as enrollments sees them."""

from modules.courses_and_events import public as courses_and_events


class CourseCatalog:
    def course(self, course_id):
        return courses_and_events.course(course_id)

    def courses(self, course_ids):
        return courses_and_events.courses(course_ids)
