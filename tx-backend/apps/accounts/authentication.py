"""JWT issuing and verification with PyJWT."""
from datetime import datetime, timezone

import jwt
from django.conf import settings
from rest_framework import authentication, exceptions

from .models import User


def _build_token(user, token_type, lifetime, **extra):
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user.id), "type": token_type, "iat": now, "exp": now + lifetime, **extra}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_access_token(user):
    return _build_token(user, "access", settings.JWT_ACCESS_TOKEN_LIFETIME)


def create_refresh_token(user, remember=True):
    return _build_token(user, "refresh", settings.JWT_REFRESH_TOKEN_LIFETIME, remember=remember)


def decode_token(raw_token, expected_type):
    try:
        payload = jwt.decode(
            raw_token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            options={"require": ["sub", "exp", "type"]},
        )
    except jwt.InvalidTokenError as error:
        raise exceptions.AuthenticationFailed("Invalid or expired token.") from error

    if payload["type"] != expected_type:
        raise exceptions.AuthenticationFailed("Invalid token type.")
    return payload


def active_user_for(payload):
    user = User.objects.filter(pk=payload["sub"]).first()
    if not user or not user.is_active:
        raise exceptions.AuthenticationFailed("This account is not available.")
    return user


class JWTAuthentication(authentication.BaseAuthentication):
    """`Authorization: Bearer <access token>`."""

    def authenticate(self, request):
        parts = authentication.get_authorization_header(request).split()
        if len(parts) != 2 or parts[0].lower() != b"bearer":
            return None
        return active_user_for(decode_token(parts[1], "access")), None

    def authenticate_header(self, request):
        return "Bearer"
