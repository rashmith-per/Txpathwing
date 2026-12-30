"""What other contexts may use about organizations."""

from .infrastructure.persistence.models import InstitutionProfile


def names():
    return list(InstitutionProfile.objects.values_list("entity_name", flat=True))
