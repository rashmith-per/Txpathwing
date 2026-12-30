from django.utils import timezone
from rest_framework import serializers

from ...application.submission import review
from ...domain.rules import MAX_MEMBERS, MAX_TEXT, section_error
from ...models import ROUNDS, SECTIONS, Registration


def check_section(value):
    error = section_error(value)
    if error:
        raise serializers.ValidationError(error)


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
        changes = {name: dict(value) if name in ROUNDS else value for name, value in data.items()}
        return review(registration, changes, timezone.now())
