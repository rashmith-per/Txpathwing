"""What other contexts may use from security. Import nothing else from this package."""

from .infrastructure.persistence.models import InstitutionProfile, StudentProfile, User
from .interfaces.api.permissions import IsAdmin, IsStudent, allow_roles

__all__ = [
    "IsAdmin", "IsStudent", "allow_roles", "instructors", "display_name",
    "organization_names", "student_colleges", "student_details",
]


def instructors():
    """The accounts a course can be assigned to."""
    return User.objects.filter(role="instructor")


def display_name(user):
    profile = getattr(user, "management_profile", None)
    return profile.full_name if profile else user.email


def organization_names():
    return list(InstitutionProfile.objects.values_list("entity_name", flat=True))


def student_colleges():
    return list(StudentProfile.objects.exclude(college="").values_list("college", flat=True))


def student_details(user):
    """What the student's own account says about them."""
    profile = getattr(user, "student_profile", None)
    return {
        "full_name": getattr(profile, "full_name", ""),
        "email": user.email,
        "phone": getattr(profile, "phone", ""),
        "college": getattr(profile, "college", ""),
    }
