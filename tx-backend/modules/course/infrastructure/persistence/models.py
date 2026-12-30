from django.conf import settings
from django.db import models

from shared.domain.choices import choices
from shared.infrastructure.models import CourseOrEvent

COURSE_CATEGORIES = (
    "Software Development", "Testing", "UI/UX Design", "DevOps", "AI/ML", "Data Science", "Soft Skills"
)


class Course(CourseOrEvent):
    instructor = models.CharField(max_length=150, blank=True, default="")  # display name, set on assignment
    assigned_instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="courses"
    )
    category = models.CharField(max_length=80, blank=True, default="")
    level = models.CharField(max_length=40, blank=True, default="")
    duration = models.CharField(max_length=60, blank=True, default="")
    prerequisites = models.CharField(max_length=300, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=choices("Published", "Upcoming", "Ongoing"), default="Upcoming"
    )

    class Meta(CourseOrEvent.Meta):
        db_table = "courses"
