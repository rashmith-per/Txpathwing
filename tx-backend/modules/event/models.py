"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import REGISTRATION_TABLES, BootcampRegistration, Event, IndustrialTrainingRegistration, WebinarRegistration, WorkshopRegistration

__all__ = ["REGISTRATION_TABLES", "BootcampRegistration", "Event", "IndustrialTrainingRegistration", "WebinarRegistration", "WorkshopRegistration"]
