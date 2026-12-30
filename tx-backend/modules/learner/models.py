"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import StudentProfile

__all__ = ["StudentProfile"]
