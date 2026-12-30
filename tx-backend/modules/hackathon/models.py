"""Django looks for models here; they live in the persistence layer."""

from .domain.rules import ROUNDS, SECTIONS, new_registration_id
from .infrastructure.persistence.models import Registration

__all__ = ["ROUNDS", "SECTIONS", "Registration", "new_registration_id"]
