"""What other contexts may use about students."""

from .container import profiles, students


def known_details(user):
    """What the student has already told us, to fill in a form."""
    return profiles.known_details(user)


def college_of(user):
    return students.account_details(user)["college"]


def colleges():
    return students.colleges()
