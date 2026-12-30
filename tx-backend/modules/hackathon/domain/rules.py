"""Rules of a hackathon team or individual registration."""

import secrets

# One column per step of the registration form.
SECTIONS = ("lead", "student", "technology", "challenge", "idea", "experience", "institution", "declaration")
ROUNDS = ("round1", "round2", "round3")
SUBMITTED = "This registration has already been submitted and can no longer be changed."
MAX_TEXT = 2000
MAX_MEMBERS = 6


def new_registration_id():
    return f"TX-REG-{secrets.token_hex(4).upper()}"


def section_error(value):
    """A step's answers: a small flat object of text, numbers, ticks or lists of text."""
    if not isinstance(value, dict) or len(value) > 30:
        return "Expected the answers of one form step."
    for item in value.values():
        parts = item if isinstance(item, list) else [item]
        flat = len(parts) <= 30 and all(isinstance(p, (str, int, float, bool)) for p in parts)
        if not flat or any(isinstance(p, str) and len(p) > MAX_TEXT for p in parts):
            return "An answer is too long or of the wrong kind."
    return ""


def missing_answers(registration):
    """The steps that still need filling in before the form can be submitted."""
    filled = lambda values, *keys: all(str(values.get(key, "")).strip() for key in keys)
    person = ("fullName", "email", "mobile")
    if registration.participant_type == "team":
        members = registration.members
        checks = {
            "Team Lead Details": filled(registration.lead, *person),
            "Team Members": bool(members) and all(filled(m, "name", "email", "mobile") for m in members),
        }
    else:
        checks = {"Student Details": filled(registration.student, *person)}
    checks |= {
        "Technology & Skills": bool(registration.technology.get("skills")),
        "Challenge Selection": filled(registration.challenge, "category"),
        "Project Idea": filled(registration.idea, "title"),
        "Declaration & Consent": bool(
            registration.declaration.get("rulesAccepted") and registration.declaration.get("infoConfirmed")
        ),
    }
    return [step for step, done in checks.items() if not done]


def drop_other_participation(registration):
    """Answers left over from the other participation type are not kept."""
    if registration.participant_type == "team":
        registration.student = {}
    else:
        registration.lead, registration.members = {}, []


def applicant(registration):
    """The answers about the person who filled the form in."""
    return registration.lead if registration.participant_type == "team" else registration.student
