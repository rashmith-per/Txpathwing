from datetime import datetime, timezone

from django.conf import settings
import jwt
from rest_framework import authentication, exceptions

from .models import User


def _build_token(user, token_type, lifetime):
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "type": token_type,
        "iat": int(now.timestamp()),
        "exp": int((now + lifetime).timestamp()),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_access_token(user):
    return _build_token(user, "access", settings.JWT_ACCESS_TOKEN_LIFETIME)


def create_refresh_token(user):
    return _build_token(user, "refresh", settings.JWT_REFRESH_TOKEN_LIFETIME)


def decode_token(raw_token, expected_type="access"):
    try:
        payload = jwt.decode(
            raw_token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except jwt.ExpiredSignatureError as exc:
        raise exceptions.AuthenticationFailed("Token has expired.") from exc
    except jwt.InvalidTokenError as exc:
        raise exceptions.AuthenticationFailed("Invalid token.") from exc

    if payload.get("type") != expected_type:
        raise exceptions.AuthenticationFailed(f"Invalid token type (expected {expected_type}).")

    if not payload.get("sub"):
        raise exceptions.AuthenticationFailed("Token is missing subject claim.")

    return payload


def get_active_user_from_payload(payload):
    try:
        user = User.objects.get(id=payload["sub"])
    except User.DoesNotExist as exc:
        raise exceptions.AuthenticationFailed("User not found.") from exc

    if not user.is_active:
        raise exceptions.AuthenticationFailed("This account has been deactivated.")

    return user


class JWTAuthentication(authentication.BaseAuthentication):
    """Authenticate requests via `Authorization: Bearer <access_token>`."""

    keyword = "Bearer"

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).decode("utf-8").strip()
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != self.keyword.lower():
            return None

        raw_token = parts[1]
        payload = decode_token(raw_token, expected_type="access")
        user = get_active_user_from_payload(payload)
        return (user, raw_token)

    def authenticate_header(self, request):
        return self.keyword
