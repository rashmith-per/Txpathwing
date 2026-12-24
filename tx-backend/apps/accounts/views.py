from django.conf import settings
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_active_user_from_payload,
)
from .models import User
from .serializers import (
    LoginSerializer,
    RefreshTokenSerializer,
    RegisterSerializer,
    UserPublicSerializer,
    get_dashboard_route,
)

REFRESH_COOKIE_NAME = "tx_refresh_token"


def _set_refresh_cookie(response, refresh_token):
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=int(settings.JWT_REFRESH_TOKEN_LIFETIME.total_seconds()),
        httponly=True,
        samesite="Lax",
        secure=not settings.DEBUG,
        path="/api/v1/auth/",
    )


def _clear_refresh_cookie(response):
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        samesite="Lax",
        path="/api/v1/auth/",
    )


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "Account created successfully. Please sign in.",
                "user": UserPublicSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        password = serializer.validated_data["password"]
        portal_role = serializer.validated_data.get("portal_role")

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.check_password(password):
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.is_active:
            return Response(
                {"detail": "This account has been deactivated."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if portal_role and user.role != portal_role:
            actual_label = user.get_role_display()
            requested_label = User.Role(portal_role).label
            return Response(
                {
                    "detail": (
                        f"Role mismatch: this account is registered as {actual_label}, "
                        f"not {requested_label}. Please sign in via the {actual_label} portal."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

        access_token = create_access_token(user)
        refresh_token = create_refresh_token(user)

        response = Response(
            {
                "access": access_token,
                "refresh": refresh_token,
                "user": UserPublicSerializer(user).data,
                "target_dashboard": get_dashboard_route(user.role),
            },
            status=status.HTTP_200_OK,
        )
        _set_refresh_cookie(response, refresh_token)
        return response


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RefreshTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        raw_refresh = serializer.validated_data.get("refresh") or request.COOKIES.get(
            REFRESH_COOKIE_NAME
        )
        if not raw_refresh:
            return Response(
                {"detail": "Refresh token is required."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        payload = decode_token(raw_refresh, expected_type="refresh")
        user = get_active_user_from_payload(payload)

        new_access = create_access_token(user)
        new_refresh = create_refresh_token(user)

        response = Response(
            {
                "access": new_access,
                "refresh": new_refresh,
            },
            status=status.HTTP_200_OK,
        )
        _set_refresh_cookie(response, new_refresh)
        return response


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        response = Response(
            {"message": "Logged out successfully."},
            status=status.HTTP_200_OK,
        )
        _clear_refresh_cookie(response)
        return response


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "user": UserPublicSerializer(request.user).data,
                "target_dashboard": get_dashboard_route(request.user.role),
            },
            status=status.HTTP_200_OK,
        )
