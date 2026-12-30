"""Keeps what a student wrote about themselves in a hackathon form the same as their profile.

Only the person who filled the form in is changed: team mates are other people. The email stays as
typed, because it may differ from the sign-in one.
"""

from .domain.rules import applicant
from .models import Registration

ANSWER_KEYS = {"full_name": "fullName", "phone": "mobile", "college": "college"}


def update_copies(event):
    copies = event.copies()
    for registration in Registration.objects.filter(user=event.user):
        answers = applicant(registration)  # the lead's answers of a team, otherwise the student's
        changed = {key: copies[name] for name, key in ANSWER_KEYS.items()
                   if name in copies and key in answers and answers[key] != copies[name]}
        if changed:
            answers.update(changed)
            registration.save(update_fields=["lead", "student"])
