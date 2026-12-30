from rest_framework import serializers

from security import public as security
from shared.domain.contact import clean_name

from ...domain.rules import LOGO_PATTERN, MAX_LOGO_CHARS
from ...models import InstitutionProfile


class InstitutionProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstitutionProfile
        fields = ["contact_name", "entity_name", "category", "logo_url"]


class InstitutionRegisterSerializer(security.AccountSerializer):
    portal, role = "institution", "institution"

    contact_name = serializers.CharField(min_length=2, max_length=150)
    entity_name = serializers.CharField(min_length=2, max_length=150)
    # Only organizations can sign up for now; older accounts of other kinds still sign in.
    category = serializers.ChoiceField(choices=[InstitutionProfile.Category.ORGANIZATION])
    logo_url = serializers.CharField(required=False, allow_blank=True, default="", max_length=MAX_LOGO_CHARS)

    def validate_entity_name(self, value):
        return clean_name(value)

    def validate_logo_url(self, value):
        if value and not LOGO_PATTERN.match(value):
            raise serializers.ValidationError("The logo must be an image or a web address.")
        return value

    def create_profile(self, user, details):
        InstitutionProfile.objects.create(user=user, **details)
