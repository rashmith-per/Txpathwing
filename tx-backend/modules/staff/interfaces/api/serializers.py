from rest_framework import serializers

from security import public as security
from shared.interfaces.fields import clean_phone

from ...models import ManagementProfile


class ManagementProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManagementProfile
        fields = [
            "full_name", "phone", "department", "designation",
            "organization", "specialization", "city", "bio", "created_by",
        ]


class InstructorCreateSerializer(security.AccountSerializer):
    portal, role = "management", "instructor"

    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(required=False, allow_blank=True, default="", max_length=20)
    department = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    designation = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    organization = serializers.CharField(required=False, allow_blank=True, default="", max_length=150)
    specialization = serializers.CharField(required=False, allow_blank=True, default="", max_length=200)
    city = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    bio = serializers.CharField(required=False, allow_blank=True, default="", max_length=2000)

    validate_phone = staticmethod(clean_phone)

    def create_profile(self, user, details):
        ManagementProfile.objects.create(user=user, created_by=self.context["request"].user, **details)


class OwnInstructorProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(min_length=2, max_length=150)

    class Meta:
        model = ManagementProfile
        fields = [
            "full_name", "phone", "department", "designation",
            "organization", "specialization", "city", "bio",
        ]
        # The admin sets these when creating the account; the instructor changes only the name and picture.
        read_only_fields = [name for name in fields if name != "full_name"]
