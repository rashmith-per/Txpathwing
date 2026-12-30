"""The queries of courses, events and their registrations."""

from django.db import IntegrityError
from django.db.models import F, Q

from security import public as security
from shared.domain.contact import clean_name
from shared.domain.exceptions import rejected
from shared.domain.student_details import FIELDS

from ...domain.rules import ALREADY_REGISTERED
from .models import REGISTRATION_TABLES, Course, Event


def courses_for(user):
    """Admins see every course, instructors their own, students the upcoming ones."""
    courses = Course.objects.all()
    if user.role == "admin":
        return courses
    if user.role == "instructor":
        return courses.filter(assigned_instructor=user)
    return courses.filter(status="Upcoming")


def public_events():
    """Drafts and college-only events stay private."""
    return Event.objects.exclude(status="Draft").filter(audience="")


def events_for_student(user, events=None):
    """Published events for everyone, and those for the student's own college."""
    college = security.student_details(user)["college"]
    mine = Q(audience="")
    if college:
        mine |= Q(audience__iexact=clean_name(college))
    return (Event.objects if events is None else events).exclude(status="Draft").filter(mine)


class DjangoEventRegistrations:
    def visible_event(self, user, pk, lock=False):
        """Only events that have a registration table: hackathons have their own team form."""
        events = Event.objects.select_for_update() if lock else None
        event = events_for_student(user, events).filter(pk=pk).first()
        return event if event and event.type in REGISTRATION_TABLES else None

    def has_registered(self, event, user):
        return REGISTRATION_TABLES[event.type].objects.filter(event=event, user=user).exists()

    def add(self, event, user, answers):
        try:
            REGISTRATION_TABLES[event.type].objects.create(
                event=event, event_title=event.title, user=user, email=user.email, **answers,
            )
        except IntegrityError as error:
            raise rejected(ALREADY_REGISTERED) from error
        Event.objects.filter(pk=event.pk).update(registrations=F("registrations") + 1)

    def registered_ids(self, user):
        return {
            event_id
            for table in REGISTRATION_TABLES.values()
            for event_id in table.objects.filter(user=user).values_list("event_id", flat=True)
        }

    def rows(self):
        return [
            {
                "id": str(row.id), "type": event_type, "event_title": row.event_title,
                "registered_at": row.created_at, **{field: getattr(row, field) for field in FIELDS},
            }
            for event_type, table in REGISTRATION_TABLES.items()
            for row in table.objects.all()
        ]
