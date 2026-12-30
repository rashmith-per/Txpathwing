"""What other contexts may use from courses. Courses are referred to by ID; prices come from the catalog."""

from dataclasses import dataclass

from .infrastructure.persistence.models import Course


@dataclass(frozen=True)
class CourseInfo:
    id: object
    title: str
    category: str
    instructor: str  # empty unless an instructor is assigned
    level: str
    duration: str


def _info(course):
    return CourseInfo(
        id=course.id, title=course.title, category=course.category,
        instructor=course.instructor if course.assigned_instructor_id else "",
        level=course.level, duration=course.duration,
    )


def course(course_id):
    found = Course.objects.filter(pk=course_id).first()
    return _info(found) if found else None


def courses(course_ids):
    """Those that exist, newest first."""
    return [_info(found) for found in Course.objects.filter(pk__in=course_ids)]


def taught_by(user):
    """The courses assigned to this instructor."""
    return [_info(found) for found in Course.objects.filter(assigned_instructor=user)]
