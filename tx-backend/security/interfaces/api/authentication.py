from rest_framework import authentication

from ...infrastructure.jwt_provider import active_user_for, decode_token


class JWTAuthentication(authentication.BaseAuthentication):
    """`Authorization: Bearer <access token>`."""

    def authenticate(self, request):
        parts = authentication.get_authorization_header(request).split()
        if len(parts) != 2 or parts[0].lower() != b"bearer":
            return None
        return active_user_for(decode_token(parts[1], "access")), None

    def authenticate_header(self, request):
        return "Bearer"
