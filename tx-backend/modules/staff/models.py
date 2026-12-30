"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import ManagementProfile

__all__ = ["ManagementProfile"]
