"""Rules of events and registering for them."""

from shared.domain.contact import clean_name

ALREADY_REGISTERED = "You have already registered for this event."
NOT_AVAILABLE = "This event is not available."


def registrations_error(registrations, capacity):
    return "Registrations cannot exceed capacity." if registrations > capacity else ""


def closed_reason(event):
    if event.status != "Registration open":
        return "Registration for this event is not open."
    if event.registrations >= event.capacity:
        return "This event is fully booked."
    return ""


def unique_names(names):
    """One entry per name, ignoring case and spacing; the first spelling listed wins."""
    unique = {clean_name(name).lower(): clean_name(name) for name in reversed(names)}
    return sorted(unique.values(), key=str.lower)
