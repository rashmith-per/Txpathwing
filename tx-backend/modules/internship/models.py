"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import Application

__all__ = ["Application"]
