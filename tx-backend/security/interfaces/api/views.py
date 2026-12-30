from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from shared.interfaces.errors import DomainErrorsMixin

from ...container import account_commands, accounts, sessions
from ...infrastructure.jwt_provider import create_refresh_token
from .permissions import IsAdmin
from .serializers import (
    ActiveStateSerializer,
    InstitutionRegisterSerializer,
    InstructorCreateSerializer,
    LoginSerializer,
    NewPasswordSerializer,
    MissingDetailsSerializer,
    StudentRegisterSerializer,
    session_payload,
)
from .throttles import LoginLimit, SignUpLimit

REFRESH_COOKIE = "tx_refresh_token"  # one per account: tx_refresh_token_<id>
COOKIE_SCOPE = {"path": "/api/v1/auth/", "samesite": "Lax"}


def refresh_cookie_name(account):
    return f"{REFRESH_COOKIE}_{account}"


def set_refresh_cookie(response, user, sid, remember):
    max_age = int(settings.JWT_REFRESH_TOKEN_LIFETIME.total_seconds()) if remember else None
    response.set_cookie(
        refresh_cookie_name(user.id),
        create_refresh_token(user, sid, remember),
        max_age=max_age,
        httponly=True,
        secure=not settings.DEBUG,
        **COOKIE_SCOPE,
    )


class PublicView(DomainErrorsMixin, APIView):
    authentication_classes = []
    permission_classes = []

    def get_authenticate_header(self, request):
        return "Bearer"  # keeps bad credentials a 401 rather than a 403


class HealthView(PublicView):
    def get(self, request):
        return Response({"status": "ok"})


class RegisterView(PublicView):
    throttle_classes = [SignUpLimit]
    serializer_class = None

    def post(self, request):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(session_payload(serializer.save()), status=status.HTTP_201_CREATED)


class StudentRegisterView(RegisterView):
    serializer_class = StudentRegisterSerializer


class InstitutionRegisterView(RegisterView):
    serializer_class = InstitutionRegisterSerializer


class LoginView(PublicView):
    throttle_classes = [LoginLimit]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user, sid, access = sessions.sign_in(data["email"], data["password"], data["portal"])
        response = Response({"access": access, **session_payload(user)})
        set_refresh_cookie(response, user, sid, data["remember"])
        return response


class RefreshView(PublicView):
    def post(self, request):
        account = str(request.data.get("account") or "")
        raw_token = request.data.get("refresh") or request.COOKIES.get(refresh_cookie_name(account))
        user, payload, access = sessions.refresh(raw_token, account)
        response = Response({"access": access})
        set_refresh_cookie(response, user, payload["sid"], payload.get("remember", True))
        return response


class LogoutView(PublicView):
    def post(self, request):
        response = Response({"detail": "Logged out."})
        account = str(request.data.get("account") or "")
        if account:
            sessions.sign_out(request.data.get("refresh") or request.COOKIES.get(refresh_cookie_name(account)))
            response.delete_cookie(refresh_cookie_name(account), **COOKIE_SCOPE)
        return response


class MeView(DomainErrorsMixin, APIView):
    def get(self, request):
        return Response(session_payload(request.user))

    def patch(self, request):
        """Fills in a college that sign-up did not ask for at the time."""
        account_commands.ensure_college_missing(request.user)
        serializer = MissingDetailsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        account_commands.fill_college(request.user, serializer.validated_data["college"])
        return Response(session_payload(request.user))


class ManagementUsersView(APIView):
    """Directory of admin, instructor and student accounts."""

    permission_classes = [IsAdmin]

    def get(self, request):
        return Response([session_payload(user) for user in accounts.directory()])


class OrganizationsView(APIView):
    """Everyone who signed up through the Organization portal."""

    permission_classes = [IsAdmin]

    def get(self, request):
        return Response([session_payload(user) for user in accounts.organizations()])


class StudentStatusView(APIView):
    """Deactivates or restores a student. A deactivated account is signed out and cannot sign in."""

    permission_classes = [IsAdmin]

    def patch(self, request, user_id):
        serializer = ActiveStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(accounts.students(), pk=user_id)
        account_commands.set_active(user, serializer.validated_data["is_active"])
        return Response(session_payload(user))


class InstructorsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response([session_payload(user) for user in accounts.instructors()])

    def post(self, request):
        serializer = InstructorCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(session_payload(serializer.save()), status=status.HTTP_201_CREATED)


class InstructorPasswordView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, user_id):
        user = get_object_or_404(accounts.instructors(), pk=user_id)
        serializer = NewPasswordSerializer(data=request.data, context={"user": user})
        serializer.is_valid(raise_exception=True)
        account_commands.set_password(user, serializer.validated_data["password"])
        return Response({"detail": "Password updated."})


class InstructorDetailView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, user_id):
        serializer = ActiveStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(accounts.instructors(), pk=user_id)
        account_commands.set_active(user, serializer.validated_data["is_active"])
        return Response(session_payload(user))

    def delete(self, request, user_id):
        get_object_or_404(accounts.instructors(), pk=user_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
