"""Signed tokens in the Authorization header, and who may call what."""

from datetime import datetime, timezone

import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import BasePermission

from .models import ACCOUNTS

ENDED = "Your session has ended. Please sign in again."


def issue_token(account):
    claims = {
        "sub": str(account.pk),
        "role": account.role,  # says which table; signed, so it cannot be swapped
        "ver": account.token_version,
        "exp": datetime.now(timezone.utc) + settings.TOKEN_LIFETIME,
    }
    return jwt.encode(claims, settings.SECRET_KEY, algorithm="HS256")


class JWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        parts = get_authorization_header(request).split()
        if len(parts) != 2 or parts[0].lower() != b"bearer":
            return None
        try:
            claims = jwt.decode(parts[1], settings.SECRET_KEY, algorithms=["HS256"], options={"require": ["exp", "sub"]})
        except jwt.InvalidTokenError:
            raise AuthenticationFailed(ENDED)
        model = ACCOUNTS.get(claims.get("role"))
        account = model and model.objects.filter(pk=claims["sub"], is_active=True).first()
        if not account or account.token_version != claims.get("ver"):
            raise AuthenticationFailed(ENDED)
        return account, None

    def authenticate_header(self, request):
        return "Bearer"


class SignedIn(BasePermission):
    """Signed in, and no longer using the emailed password."""

    message = "Change your password to continue."

    def has_permission(self, request, view):
        return bool(request.user and not request.user.must_change_password)


def only(role):
    """Permission for one kind of account."""

    class OnlyRole(SignedIn):
        def has_permission(self, request, view):
            return super().has_permission(request, view) and request.user.role == role

    return OnlyRole


IsSuperAdmin = only("super_admin")
IsAdmin = only("admin")
IsInstructor = only("instructor")
