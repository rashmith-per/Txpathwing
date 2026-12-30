"""JWT issuing and verification with PyJWT."""
import uuid
from datetime import datetime, timezone

import jwt
from django.conf import settings
from rest_framework import exceptions

from .persistence.models import RevokedSession, User


def _build_token(user, token_type, lifetime, **extra):
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user.id), "type": token_type, "iat": now, "exp": now + lifetime, **extra}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def _password_stamp(user):
    """Changes with the password, so an admin's reset ends the instructor's existing sessions."""
    return {"pwd": user.get_session_auth_hash()} if user.role == "instructor" else {}


def new_session_id():
    """One per sign-in, carried by all of its tokens so that signing out can cancel them."""
    return uuid.uuid4().hex


def create_access_token(user, sid):
    return _build_token(user, "access", settings.JWT_ACCESS_TOKEN_LIFETIME, sid=sid, **_password_stamp(user))


def create_refresh_token(user, sid, remember=True):
    lifetime = settings.JWT_REFRESH_TOKEN_LIFETIME
    return _build_token(user, "refresh", lifetime, sid=sid, remember=remember, **_password_stamp(user))


def revoke_session(refresh_token):
    """Cancels the sign-in this token belongs to. An invalid or expired token needs no cancelling."""
    try:
        sid = decode_token(refresh_token, "refresh")["sid"]
    except exceptions.AuthenticationFailed:
        return
    now = datetime.now(timezone.utc)
    RevokedSession.objects.filter(expires_at__lt=now).delete()
    RevokedSession.objects.update_or_create(sid=sid, defaults={"expires_at": now + settings.JWT_REFRESH_TOKEN_LIFETIME})


def decode_token(raw_token, expected_type):
    try:
        payload = jwt.decode(
            raw_token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            options={"require": ["sub", "exp", "type", "sid"]},
        )
    except jwt.InvalidTokenError as error:
        raise exceptions.AuthenticationFailed("Invalid or expired token.") from error

    if payload["type"] != expected_type:
        raise exceptions.AuthenticationFailed("Invalid token type.")
    return payload


def active_user_for(payload):
    if RevokedSession.objects.filter(sid=payload["sid"]).exists():
        raise exceptions.AuthenticationFailed("You have signed out. Please sign in again.")
    user = User.objects.filter(pk=payload["sub"]).first()
    if not user or not user.is_active:
        raise exceptions.AuthenticationFailed("This account is not available.")
    if payload.get("pwd") != _password_stamp(user).get("pwd"):
        raise exceptions.AuthenticationFailed("Your password was changed. Please sign in again.")
    return user


class JwtTokens:
    """The tokens as the application layer sees them."""

    def new_session_id(self):
        return new_session_id()

    def access(self, user, sid):
        return create_access_token(user, sid)

    def read_refresh(self, raw_token):
        return decode_token(raw_token, "refresh")

    def active_user(self, payload):
        return active_user_for(payload)

    def revoke(self, raw_token):
        revoke_session(raw_token)
