from rest_framework import serializers

from security import public as security
from shared.domain.contact import clean_name
from shared.interfaces.fields import clean_phone

from ...container import profiles, students
from ...models import StudentProfile


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ["full_name", "phone", "college", "graduation_year"]


class StudentRegisterSerializer(security.AccountSerializer):
    portal, role = "student", "student"

    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(max_length=20)
    college = serializers.CharField(min_length=2, max_length=150)
    graduation_year = serializers.IntegerField(required=False, allow_null=True, min_value=1950, max_value=2100)

    validate_phone = staticmethod(clean_phone)

    def validate_college(self, value):
        return clean_name(value)

    def create_profile(self, user, details):
        students.add(user, details)


class MissingDetailsSerializer(serializers.Serializer):
    """An older student account fills in what sign-up did not ask for at the time."""

    college = serializers.CharField(min_length=2, max_length=150)

    def validate_college(self, value):
        return clean_name(value)


def complete_profile(user, data):
    profiles.ensure_college_missing(user)
    serializer = MissingDetailsSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    profiles.fill_college(user, serializer.validated_data["college"])


class OwnStudentProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(max_length=20, allow_blank=True)
    college = serializers.CharField(min_length=2, max_length=150, allow_blank=True)
    graduation_year = serializers.IntegerField(allow_null=True, min_value=1950, max_value=2100)

    class Meta:
        model = StudentProfile
        fields = ["full_name", "phone", "college", "graduation_year"]

    def validate_phone(self, value):
        return clean_phone(value)

    def validate_college(self, value):
        college = clean_name(value)
        if self.instance.college and college != self.instance.college:
            raise serializers.ValidationError("Your college is already set.")
        return college
