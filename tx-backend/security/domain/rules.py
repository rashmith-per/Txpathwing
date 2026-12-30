"""Who may sign in where, and what an account may change."""

from shared.domain.exceptions import Forbidden

EMAIL_TAKEN = "An account with this email address already exists."
DASHBOARDS = {
    "student": "/dashboard",
    "institution": "/institution-dashboard",
    "instructor": "/instructor-dashboard",
    "admin": "/admin-dashboard",
}
PORTAL_NAMES = {"student": "Student", "institution": "Organization", "management": "Management"}


def ensure_may_sign_in(user, portal):
    if not user.is_active:
        raise Forbidden("This account has been deactivated.")
    if user.portal != portal:
        raise Forbidden(f"This account belongs to the {PORTAL_NAMES[user.portal]} portal. Please sign in there.")


def ensure_college_missing(profile):
    """A college is filled in once. Changing it would open other colleges' events."""
    if not profile or profile.college:
        raise Forbidden("Your college is already set.")
