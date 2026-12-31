from django.contrib.auth.password_validation import validate_password
from django.core.validators import RegexValidator
from rest_framework import serializers

phone_rule = RegexValidator(r"^\+?[0-9][0-9 -]{8,16}[0-9]$", "Enter a valid mobile number.")


def account_data(account):
    """What the app is told about an account. Never the password."""
    organization = getattr(account, "organization", None)
    return {
        "id": account.pk,
        "public_id": account.public_id,
        "email": account.email,
        "full_name": account.full_name,
        "phone": account.phone,
        "role": account.role,
        "organization": organization.name if organization else "",
        "details": getattr(account, "details", {}),
        "is_active": account.is_active,
        "must_change_password": account.must_change_password,
        "created_at": account.created_at,
    }


class NewAccountSerializer(serializers.Serializer):
    full_name = serializers.CharField(min_length=2, max_length=150)
    email = serializers.EmailField(max_length=254)
    phone = serializers.CharField(max_length=20, validators=[phone_rule], required=False, allow_blank=True)


class NewInstructorSerializer(NewAccountSerializer):
    details = serializers.DictField(child=serializers.CharField(max_length=500, allow_blank=True), required=False)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False)


def password_field(**extra):
    return serializers.CharField(max_length=128, trim_whitespace=False, **extra)


class ChangePasswordSerializer(serializers.Serializer):
    old_password = password_field()
    new_password = password_field()
    confirm_password = password_field()

    def validate(self, data):
        account = self.context["account"]
        if not account.check_password(data["old_password"]):
            raise serializers.ValidationError({"old_password": "The old password is wrong."})
        if data["new_password"] != data["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "The new passwords do not match."})
        if data["new_password"] == data["old_password"]:
            raise serializers.ValidationError({"new_password": "Choose a password different from the old one."})
        validate_password(data["new_password"], account)
        return data


class AccountChangeSerializer(serializers.Serializer):
    is_active = serializers.BooleanField(required=False)
    password = password_field(required=False, validators=[validate_password])
