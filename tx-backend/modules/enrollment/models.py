"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import Enrollment

__all__ = ["Enrollment"]
