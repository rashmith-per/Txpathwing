"""What other contexts may use from the hackathon."""

from .domain.rules import applicant
from .infrastructure.persistence.models import Registration


def applicant_answers(user):
    """What this student wrote about themselves in their hackathon forms, newest first."""
    return [applicant(registration) for registration in Registration.objects.filter(user=user).order_by("-updated_at")]
