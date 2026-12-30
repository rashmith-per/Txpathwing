"""Sending in a registration, and judging it."""

from shared.domain.exceptions import rejected

from ..domain.rules import drop_other_participation, missing_answers


def submit(registration, now):
    """Submitting twice changes nothing. `registration` is saved through its own `save`."""
    if registration.submitted_at:
        return
    missing = missing_answers(registration)
    if missing:
        raise rejected(f"Please complete: {', '.join(missing)}.")
    drop_other_participation(registration)
    registration.submitted_at = now
    registration.save()


def review(registration, changes, now):
    """An administrator's verification, attendance and scores."""
    if "verified" in changes:
        registration.verified_at = now if changes["verified"] else None
    for name, value in changes.items():
        setattr(registration, name, value)
    registration.save()
    return registration
