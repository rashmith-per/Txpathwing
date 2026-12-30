"""What other contexts may use from courses and events. Courses are referred to by ID."""

from dataclasses import dataclass

from .container import event_registrations
from .infrastructure.persistence.models import Course


@dataclass(frozen=True)
class CourseInfo:
    id: object
    title: str
    category: str
    instructor: str  # empty unless an instructor is assigned
    level: str
    duration: str
    price: str  # as the admin typed it


def _info(course):
    return CourseInfo(
        id=course.id, title=course.title, category=course.category,
        instructor=course.instructor if course.assigned_instructor_id else "",
        level=course.level, duration=course.duration, price=course.price,
    )


def course(course_id):
    found = Course.objects.filter(pk=course_id).first()
    return _info(found) if found else None


def courses(course_ids):
    """Those that exist, newest first."""
    return [_info(found) for found in Course.objects.filter(pk__in=course_ids)]


def known_details(user):
    """What the student has already told us, to fill in a form."""
    return event_registrations.known_details(user)
