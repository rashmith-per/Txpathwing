"""Django looks for models here; they live in the persistence layer."""

from .infrastructure.persistence.models import COURSE_CATEGORIES, Course

__all__ = ["COURSE_CATEGORIES", "Course"]
