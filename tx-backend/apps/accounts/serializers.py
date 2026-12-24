import re

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import User

ROLE_DASHBOARD_ROUTES = {
    User.Role.STUDENT: "/dashboard",
    User.Role.INSTRUCTOR: "/instructor-dashboard",
    User.Role.INSTITUTION: "/institution-dashboard",
    User.Role.ADMIN: "/admin-dashboard",
}

SELF_REGISTER_ROLES = (
    User.Role.STUDENT,
    User.Role.INSTRUCTOR,
    User.Role.INSTITUTION,
)

PHONE_REGEX = re.compile(r"^\+?[0-9]{10,14}$")


def get_dashboard_route(role):
    return ROLE_DASHBOARD_ROUTES.get(role, "/dashboard")


class UserPublicSerializer(serializers.ModelSerializer):
    target_dashboard = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "full_name",
            "phone",
            "role",
            "is_active",
            "target_dashboard",
            "created_at",
        )
        read_only_fields = fields

    def get_target_dashboard(self, obj):
        return get_dashboard_route(obj.role)


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, min_length=2, trim_whitespace=True)
    email = serializers.EmailField(max_length=254)
    phone = serializers.CharField(max_length=15, required=False, allow_blank=True, default="")
    role = serializers.ChoiceField(choices=User.Role.choices, default=User.Role.STUDENT)
    password = serializers.CharField(write_only=True, min_length=8, style={"input_type": "password"})
    confirm_password = serializers.CharField(write_only=True, required=False, style={"input_type": "password"})

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_phone(self, value):
        cleaned = re.sub(r"[\s\-()]", "", value or "")
        if cleaned and not PHONE_REGEX.match(cleaned):
            raise serializers.ValidationError("Enter a valid phone number (10-14 digits).")
        return cleaned

    def validate_role(self, value):
        if value not in SELF_REGISTER_ROLES:
            raise serializers.ValidationError(
                "Admin accounts cannot be self-registered."
            )
        return value

    def validate(self, attrs):
        password = attrs.get("password", "")
        confirm_password = attrs.get("confirm_password")

        if confirm_password is not None and password != confirm_password:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})

        temp_user = User(
            email=attrs.get("email", ""),
            full_name=attrs.get("full_name", ""),
        )
        try:
            validate_password(password, user=temp_user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})

        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password", None)
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, style={"input_type": "password"})
    portal_role = serializers.ChoiceField(
        choices=User.Role.choices,
        required=False,
        allow_null=True,
        allow_blank=True,
    )

    def validate_email(self, value):
        return value.strip().lower()

    def validate_portal_role(self, value):
        return value or None


class RefreshTokenSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=True)
