import base64

from rest_framework import serializers

from modules.accounts.models import email_taken
from modules.accounts.serializers import phone_rule

from .models import Organization

LOGO_LIMIT = 2 * 1024 * 1024
# The first bytes decide the type; the file name and the browser's claim are not trusted.
SIGNATURES = {b"\x89PNG\r\n\x1a\n": "image/png", b"\xff\xd8\xff": "image/jpeg", b"RIFF": "image/webp"}


class JoinRequestSerializer(serializers.Serializer):
    name = serializers.CharField(min_length=2, max_length=150)
    email = serializers.EmailField(max_length=254)
    phone = serializers.CharField(max_length=20, validators=[phone_rule])
    logo = serializers.FileField()

    def validate_email(self, value):
        value = value.lower()
        open_request = Organization.objects.filter(email=value).exclude(status=Organization.Status.REJECTED)
        if open_request.exists() or email_taken(value):
            raise serializers.ValidationError("This email has already been used. Please use another one.")
        return value

    def validate_logo(self, upload):
        if upload.size > LOGO_LIMIT:
            raise serializers.ValidationError("The logo must be 2 MB or smaller.")
        data = upload.read()
        kind = next((kind for start, kind in SIGNATURES.items() if data.startswith(start)), None)
        if not kind or (kind == "image/webp" and data[8:12] != b"WEBP"):
            raise serializers.ValidationError("Upload a PNG, JPG or WEBP image.")
        return f"data:{kind};base64,{base64.b64encode(data).decode()}"


class OrganizationSerializer(serializers.ModelSerializer):
    admins = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = ["id", "name", "email", "phone", "logo", "status", "is_training_centre", "created_at", "admins"]

    def get_admins(self, organization):
        return [
            {"id": user.id, "public_id": user.public_id, "full_name": user.full_name, "email": user.email,
             "is_active": user.is_active}
            for user in organization.admins.all()
        ]
