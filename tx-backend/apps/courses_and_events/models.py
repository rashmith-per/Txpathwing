import uuid

from django.conf import settings
from django.db import models


def choices(*values):
    return [(value, value) for value in values]


class CourseOrEvent(models.Model):
    """Columns that courses and events have in common. Not a table of its own."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    organization = models.CharField(max_length=150, blank=True, default="")
    description = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]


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
    price = models.CharField(max_length=40, blank=True, default="")
    prerequisites = models.CharField(max_length=300, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=choices("Published", "Upcoming", "Ongoing"), default="Upcoming"
    )

    class Meta(CourseOrEvent.Meta):
        db_table = "courses"


class Event(CourseOrEvent):
    venue = models.CharField(max_length=200, blank=True, default="")
    audience = models.CharField(max_length=150, blank=True, default="")  # organization name; empty: everyone
    type = models.CharField(
        max_length=20, choices=choices("Hackathon", "Workshop", "Bootcamp", "Webinar", "Industrial Training"), default="Hackathon"
    )
    mode = models.CharField(max_length=10, choices=choices("Online", "Onsite", "Hybrid"), default="Online")
    date = models.CharField(max_length=80, blank=True, default="")
    capacity = models.PositiveIntegerField(default=100)
    registrations = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=20, choices=choices("Upcoming", "Registration open", "Draft"), default="Upcoming"
    )

    class Meta(CourseOrEvent.Meta):
        db_table = "events"
