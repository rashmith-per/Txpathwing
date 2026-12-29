import re

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from rest_framework import serializers

from .models import InstitutionProfile, ManagementProfile, Portal, Role, StudentProfile, User

PHONE_PATTERN = re.compile(r"\+?\d{10,13}")
LOGO_PATTERN = re.compile(r"(https?://|data:image/(png|jpe?g|svg\+xml|webp|gif);base64,)")
MAX_LOGO_CHARS = 3_600_000  # a 2.5 MB image once base64 encoded
EMAIL_TAKEN = "An account with this email address already exists."

DASHBOARDS = {
    Role.STUDENT: "/dashboard",
    Role.INSTITUTION: "/institution-dashboard",
    Role.INSTRUCTOR: "/instructor-dashboard",
    Role.ADMIN: "/admin-dashboard",
}


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "portal", "role", "is_active", "created_at"]


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ["full_name", "phone", "college", "graduation_year"]


class InstitutionProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstitutionProfile
        fields = ["contact_name", "entity_name", "category", "logo_url"]


class ManagementProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManagementProfile
        fields = [
            "full_name", "phone", "department", "designation",
            "organization", "specialization", "city", "bio", "created_by",
        ]


PROFILES = {
    Portal.STUDENT: ("student_profile", StudentProfileSerializer),
    Portal.INSTITUTION: ("institution_profile", InstitutionProfileSerializer),
    Portal.MANAGEMENT: ("management_profile", ManagementProfileSerializer),
}


def session_payload(user):
    attribute, serializer = PROFILES[user.portal]
    profile = getattr(user, attribute, None)
    return {
        "user": UserSerializer(user).data,
        "profile": serializer(profile).data if profile else None,
        "target_dashboard": DASHBOARDS[user.role],
    }


def clean_phone(value):
    cleaned = re.sub(r"[\s\-()]", "", value)
    if cleaned and not PHONE_PATTERN.fullmatch(cleaned):
        raise serializers.ValidationError("Enter a phone number with 10 to 13 digits.")
    return cleaned


def clean_name(value):
    """One spacing for organization names, so students and events can be matched."""
    return " ".join(value.split())


class AccountSerializer(serializers.Serializer):
    """Shared by every endpoint that creates a `users` row plus its profile."""

    portal = None
    role = None
    profile_model = None

    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, max_length=128, trim_whitespace=False)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError(EMAIL_TAKEN)
        return email

    def validate(self, attrs):
        try:
            validate_password(attrs["password"], User(email=attrs["email"]))
        except DjangoValidationError as error:
            raise serializers.ValidationError({"password": error.messages}) from error
        return attrs

    def profile_extras(self):
        return {}

    def create(self, validated_data):
        email = validated_data.pop("email")
        password = validated_data.pop("password")
        try:
            with transaction.atomic():
                user = User.objects.create_user(email, password, portal=self.portal, role=self.role)
                self.profile_model.objects.create(user=user, **validated_data, **self.profile_extras())
        except IntegrityError as error:  # two sign-ups racing for one email
            raise serializers.ValidationError({"email": [EMAIL_TAKEN]}) from error
        return user


class StudentRegisterSerializer(AccountSerializer):
    portal, role, profile_model = Portal.STUDENT, Role.STUDENT, StudentProfile

    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(max_length=20)
    college = serializers.CharField(min_length=2, max_length=150)
    graduation_year = serializers.IntegerField(required=False, allow_null=True, min_value=1950, max_value=2100)

    validate_phone = staticmethod(clean_phone)

    def validate_college(self, value):
        return clean_name(value)


class MissingDetailsSerializer(serializers.Serializer):
    """An older student account fills in what sign-up did not ask for at the time."""

    college = serializers.CharField(min_length=2, max_length=150)

    def validate_college(self, value):
        return clean_name(value)


class InstitutionRegisterSerializer(AccountSerializer):
    portal, role, profile_model = Portal.INSTITUTION, Role.INSTITUTION, InstitutionProfile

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


class InstructorCreateSerializer(AccountSerializer):
    portal, role, profile_model = Portal.MANAGEMENT, Role.INSTRUCTOR, ManagementProfile

    full_name = serializers.CharField(min_length=2, max_length=150)
    phone = serializers.CharField(required=False, allow_blank=True, default="", max_length=20)
    department = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    designation = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    organization = serializers.CharField(required=False, allow_blank=True, default="", max_length=150)
    specialization = serializers.CharField(required=False, allow_blank=True, default="", max_length=200)
    city = serializers.CharField(required=False, allow_blank=True, default="", max_length=100)
    bio = serializers.CharField(required=False, allow_blank=True, default="", max_length=2000)

    validate_phone = staticmethod(clean_phone)

    def profile_extras(self):
        return {"created_by": self.context["request"].user}


class NewPasswordSerializer(serializers.Serializer):
    """An admin setting a new password for the account given as `context["user"]`."""

    password = serializers.CharField(write_only=True, max_length=128, trim_whitespace=False)

    def validate_password(self, value):
        try:
            validate_password(value, self.context["user"])
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages) from error
        return value


class ActiveStateSerializer(serializers.Serializer):
    is_active = serializers.BooleanField()


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False)
    portal = serializers.ChoiceField(choices=Portal.choices)
    remember = serializers.BooleanField(required=False, default=True)

    def validate_email(self, value):
        return value.strip().lower()
