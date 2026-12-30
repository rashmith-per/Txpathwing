"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import (
    COURSE_CATEGORIES,
    REGISTRATION_TABLES,
    BootcampRegistration,
    Course,
    Event,
    IndustrialTrainingRegistration,
    WebinarRegistration,
    WorkshopRegistration,
)

__all__ = [
    "COURSE_CATEGORIES",
    "REGISTRATION_TABLES",
    "BootcampRegistration",
    "Course",
    "Event",
    "IndustrialTrainingRegistration",
    "WebinarRegistration",
    "WorkshopRegistration",
]
