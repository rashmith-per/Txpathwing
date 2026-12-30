"""What other contexts may use about instructors."""

from security import public as security


def instructors():
    """The accounts a course can be assigned to."""
    return security.users(role="instructor")


def display_name(user):
    profile = getattr(user, "management_profile", None)
    return profile.full_name if profile else user.email
