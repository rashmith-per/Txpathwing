from django.utils import timezone
from rest_framework import serializers

from .models import ROUNDS, SECTIONS, Registration

MAX_TEXT = 2000
MAX_MEMBERS = 6


def check_section(value):
    """A step's answers: a small flat object of text, numbers, ticks or lists of text."""
    if not isinstance(value, dict) or len(value) > 30:
        raise serializers.ValidationError("Expected the answers of one form step.")
    for item in value.values():
        parts = item if isinstance(item, list) else [item]
        flat = len(parts) <= 30 and all(isinstance(p, (str, int, float, bool)) for p in parts)
        if not flat or any(isinstance(p, str) and len(p) > MAX_TEXT for p in parts):
            raise serializers.ValidationError("An answer is too long or of the wrong kind.")


def check_members(value):
    if not isinstance(value, list) or len(value) > MAX_MEMBERS:
        raise serializers.ValidationError(f"A team has at most {MAX_MEMBERS} members.")
    for member in value:
        check_section(member)


class RegistrationStepSerializer(serializers.ModelSerializer):
    """What the public form may write. Admin-only columns are not listed."""

    members = serializers.JSONField(required=False, validators=[check_members])

    class Meta:
        model = Registration
        fields = ["id", "registration_id", "participant_type", "members", *SECTIONS]
        extra_kwargs = {name: {"validators": [check_section]} for name in SECTIONS}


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


class EvaluationSerializer(serializers.Serializer):
    innovation = serializers.IntegerField(min_value=0, max_value=100)
    technical = serializers.IntegerField(min_value=0, max_value=100)
    presentation = serializers.IntegerField(min_value=0, max_value=100)
    total = serializers.IntegerField(min_value=0, max_value=100)
    comments = serializers.CharField(allow_blank=True, max_length=MAX_TEXT)
    decision = serializers.ChoiceField(choices=["QUALIFIED", "NOT_QUALIFIED", "CLARIFICATION", ""])


class TeamSerializer(serializers.ModelSerializer):
    """A submitted registration as administrators see and judge it."""

    attendance = serializers.ChoiceField(choices=["Present", "Absent", ""], required=False)
    round1 = EvaluationSerializer(required=False)
    round2 = EvaluationSerializer(required=False)
    round3 = EvaluationSerializer(required=False)

    class Meta:
        model = Registration
        fields = [
            "id", "registration_id", "participant_type", "members", *SECTIONS,
            "submitted_at", "verified", "verified_at", "attendance", *ROUNDS,
        ]
        read_only_fields = [
            "registration_id", "participant_type", "members", *SECTIONS, "submitted_at", "verified_at"
        ]

    def update(self, registration, data):
        if "verified" in data:
            registration.verified_at = timezone.now() if data["verified"] else None
        for name, value in data.items():
            setattr(registration, name, dict(value) if name in ROUNDS else value)
        registration.save()
        return registration
