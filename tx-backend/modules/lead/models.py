"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import Enquiry

__all__ = ["Enquiry"]
