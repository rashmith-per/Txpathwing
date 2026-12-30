import uuid

from django.conf import settings
from django.db import models

from shared.domain.choices import choices
from shared.domain.student_details import YEARS_OF_STUDY
from shared.infrastructure.models import CourseOrEvent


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


class EventRegistration(models.Model):
    """One student signed up for one event. Each event type keeps its own table."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Both links may empty out later; the answers below stay as the record.
    event = models.ForeignKey(Event, null=True, on_delete=models.SET_NULL, related_name="+")
    event_title = models.CharField(max_length=200)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    full_name = models.CharField(max_length=150)
    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=15)
    college = models.CharField(max_length=150)
    department = models.CharField(max_length=100)
    year_of_study = models.CharField(max_length=20, choices=choices(*YEARS_OF_STUDY))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["event", "user"], name="%(class)s_once_per_student")]


class WorkshopRegistration(EventRegistration):
    class Meta(EventRegistration.Meta):
        db_table = "workshop"


class BootcampRegistration(EventRegistration):
    class Meta(EventRegistration.Meta):
        db_table = "bootcamp"


class WebinarRegistration(EventRegistration):
    class Meta(EventRegistration.Meta):
        db_table = "webinar"


class IndustrialTrainingRegistration(EventRegistration):
    class Meta(EventRegistration.Meta):
        db_table = "industrial_training"


# Hackathons are not here: they have their own team form and `hackathon` table.
REGISTRATION_TABLES = {
    "Workshop": WorkshopRegistration,
    "Bootcamp": BootcampRegistration,
    "Webinar": WebinarRegistration,
    "Industrial Training": IndustrialTrainingRegistration,
}
