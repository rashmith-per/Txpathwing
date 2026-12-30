from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from ...container import account_commands, accounts
from ...domain.rules import DASHBOARDS, EMAIL_TAKEN
from ...models import Portal, User
from .profiles import PROFILES


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "portal", "role", "is_active", "created_at"]


def session_payload(user):
    registered = PROFILES[user.portal]
    profile = getattr(user, registered.attribute, None)
    return {
        "user": UserSerializer(user).data,
        "profile": registered.serializer(profile).data if profile else None,
        "target_dashboard": DASHBOARDS[user.role],
    }


class AccountSerializer(serializers.Serializer):
    """Shared by every endpoint that creates a `users` row plus its profile."""

    portal = None
    role = None

    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, max_length=128, trim_whitespace=False)

    def validate_email(self, value):
        email = value.strip().lower()
        if accounts.email_taken(email):
            raise serializers.ValidationError(EMAIL_TAKEN)
        return email

    def validate(self, attrs):
        try:
            validate_password(attrs["password"], User(email=attrs["email"]))
        except DjangoValidationError as error:
            raise serializers.ValidationError({"password": error.messages}) from error
        return attrs

    def create_profile(self, user, details):
        raise NotImplementedError

    def create(self, validated_data):
        email = validated_data.pop("email")
        password = validated_data.pop("password")
        return account_commands.register(
            self.portal, self.role, email, password, lambda user: self.create_profile(user, validated_data)
        )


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
