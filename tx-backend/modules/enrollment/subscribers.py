"""Keeps the names on enrollments the same as the profiles and course assignments."""

from modules.course import public as courses

from .models import Enrollment


def student_changed(event):
    Enrollment.objects.filter(user=event.user).update(student_name=event.full_name, student_email=event.email)


def instructor_renamed(event):
    ids = [course.id for course in courses.taught_by(event.user)]
    Enrollment.objects.filter(course_id__in=ids).update(instructor_name=event.full_name)


def course_reassigned(event):
    Enrollment.objects.filter(course_id=event.course_id).update(instructor_name=event.instructor_name)
