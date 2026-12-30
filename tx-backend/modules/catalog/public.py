"""The only place a price comes from. Courses are referred to by ID."""

from .domain.pricing import amount_of, price_in_paise
from .infrastructure.persistence.models import CoursePrice

__all__ = ["price_in_paise", "label_of", "labels", "set_price"]


def label_of(course_id):
    found = CoursePrice.objects.filter(course_id=course_id).values_list("label", flat=True).first()
    return found or ""


def labels():
    """Every price as typed, by course ID, for listing many courses at once."""
    return dict(CoursePrice.objects.values_list("course_id", "label"))


def set_price(course_id, label):
    CoursePrice.objects.update_or_create(course_id=course_id, defaults={"label": label, "amount": amount_of(label)})
