"""Rules of courses, events and registering for them."""

from shared.domain.contact import clean_name
from shared.domain.student_details import YEARS_OF_STUDY

ALREADY_REGISTERED = "You have already registered for this event."
NOT_AVAILABLE = "This event is not available."
# Where a student's hackathon answers hold each detail.
HACKATHON_KEYS = {"full_name": "fullName", "phone": "mobile", "college": "college",
                  "department": "department", "year_of_study": "year"}


def assignment_error(instructor, current):
    """A deactivated instructor keeps their courses but cannot be given new ones."""
    if instructor and not instructor.is_active and instructor != current:
        return "This instructor account is deactivated."
    return ""


def registrations_error(registrations, capacity):
    return "Registrations cannot exceed capacity." if registrations > capacity else ""


def closed_reason(event):
    if event.status != "Registration open":
        return "Registration for this event is not open."
    if event.registrations >= event.capacity:
        return "This event is fully booked."
    return ""


def merge_details(account, hackathon_answers):
    """What the student has already told us: their account first, then their hackathon forms, newest first."""
    details = {**account, "department": "", "year_of_study": ""}
    for person in hackathon_answers:
        for field, key in HACKATHON_KEYS.items():
            details[field] = details[field] or str(person.get(key, "")).strip()
    if details["year_of_study"] not in YEARS_OF_STUDY:
        details["year_of_study"] = ""
    return details


def unique_names(names):
    """One entry per name, ignoring case and spacing; the first spelling listed wins."""
    unique = {clean_name(name).lower(): clean_name(name) for name in reversed(names)}
    return sorted(unique.values(), key=str.lower)
