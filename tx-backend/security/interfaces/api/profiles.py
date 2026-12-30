"""Each context that keeps details about a portal's accounts registers them here when Django starts."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Profile:
    attribute: str  # the user's reverse one-to-one, e.g. "student_profile"
    serializer: type
    complete: object = None  # `complete(user, data)` fills in what sign-up did not ask for


PROFILES = {}


def register_profile(portal, attribute, serializer, complete=None):
    PROFILES[portal] = Profile(attribute, serializer, complete)
