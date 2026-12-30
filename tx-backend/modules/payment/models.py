"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import Payment

__all__ = ["Payment"]
