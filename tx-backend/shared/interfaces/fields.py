"""Serializer pieces used by more than one context."""

from rest_framework import serializers

from shared.domain import contact
from shared.domain.student_details import YEARS_OF_STUDY


def clean_phone(value):
    cleaned = contact.strip_phone(value)
    if not contact.is_phone(cleaned):
        raise serializers.ValidationError(contact.PHONE_MESSAGE)
    return cleaned


class StudentDetailsSerializer(serializers.Serializer):
    """The basic details asked for. The email is always the account's own."""

    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(max_length=20)
    college = serializers.CharField(min_length=2, max_length=150)
    department = serializers.CharField(min_length=2, max_length=100)
    year_of_study = serializers.ChoiceField(choices=YEARS_OF_STUDY)

    def validate_phone(self, value):
        return clean_phone(value)

    def validate_college(self, value):
        return contact.clean_name(value)
