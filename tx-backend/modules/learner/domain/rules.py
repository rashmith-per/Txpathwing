"""Rules about what is known of a student."""

from shared.domain.exceptions import Forbidden
from shared.domain.student_details import YEARS_OF_STUDY

# Where a student's hackathon answers hold each detail.
HACKATHON_KEYS = {"full_name": "fullName", "phone": "mobile", "college": "college",
                  "department": "department", "year_of_study": "year"}


def ensure_college_missing(profile):
    """A college is filled in once. Changing it would open other colleges' events."""
    if not profile or profile.college:
        raise Forbidden("Your college is already set.")


def merge_details(account, hackathon_answers):
    """What the student has already told us: their account first, then their hackathon forms, newest first."""
    details = {**account, "department": "", "year_of_study": ""}
    for person in hackathon_answers:
        for field, key in HACKATHON_KEYS.items():
            details[field] = details[field] or str(person.get(key, "")).strip()
    if details["year_of_study"] not in YEARS_OF_STUDY:
        details["year_of_study"] = ""
    return details
