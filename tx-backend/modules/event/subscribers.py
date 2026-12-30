"""Keeps the student details on event registrations the same as the student's profile."""

from .models import (
    BootcampRegistration,
    IndustrialTrainingRegistration,
    WebinarRegistration,
    WorkshopRegistration,
)

REGISTRATIONS = (WorkshopRegistration, BootcampRegistration, WebinarRegistration, IndustrialTrainingRegistration)


def update_copies(event):
    for registration in REGISTRATIONS:
        registration.objects.filter(user=event.user).update(**event.copies())
