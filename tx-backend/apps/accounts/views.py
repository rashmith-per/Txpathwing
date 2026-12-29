from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import exceptions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import active_user_for, create_access_token, create_refresh_token, decode_token
from .models import User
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

REFRESH_COOKIE = "tx_refresh_token"  # one per account: tx_refresh_token_<id>
COOKIE_SCOPE = {"path": "/api/v1/auth/", "samesite": "Lax"}
PORTAL_NAMES = {"student": "Student", "institution": "Organization", "management": "Management"}


def refresh_cookie_name(account):
    return f"{REFRESH_COOKIE}_{account}"


def set_refresh_cookie(response, user, remember):
    max_age = int(settings.JWT_REFRESH_TOKEN_LIFETIME.total_seconds()) if remember else None
    response.set_cookie(
        refresh_cookie_name(user.id),
        create_refresh_token(user, remember),
        max_age=max_age,
        httponly=True,
        secure=not settings.DEBUG,
        **COOKIE_SCOPE,
    )


class PublicView(APIView):
    authentication_classes = []
    permission_classes = []

    def get_authenticate_header(self, request):
        return "Bearer"  # keeps bad credentials a 401 rather than a 403


class HealthView(PublicView):
    def get(self, request):
        return Response({"status": "ok"})


class RegisterView(PublicView):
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
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = User.objects.filter(email=data["email"]).first()
        if not user:
            make_password(data["password"])  # same work as a real check
        if not user or not user.check_password(data["password"]):
            raise exceptions.AuthenticationFailed("Invalid email or password.")
        if not user.is_active:
            raise exceptions.PermissionDenied("This account has been deactivated.")
        if user.portal != data["portal"]:
            raise exceptions.PermissionDenied(
                f"This account belongs to the {PORTAL_NAMES[user.portal]} portal. Please sign in there."
            )

        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

        response = Response({"access": create_access_token(user), **session_payload(user)})
        set_refresh_cookie(response, user, data["remember"])
        return response


class RefreshView(PublicView):
    def post(self, request):
        account = str(request.data.get("account") or "")
        raw_token = request.data.get("refresh") or request.COOKIES.get(refresh_cookie_name(account))
        if not isinstance(raw_token, str) or not raw_token:
            raise exceptions.NotAuthenticated("Refresh token is required.")

        payload = decode_token(raw_token, "refresh")
        user = active_user_for(payload)
        if account and str(user.id) != account:
            raise exceptions.NotAuthenticated("This session belongs to another account.")
        response = Response({"access": create_access_token(user)})
        set_refresh_cookie(response, user, payload.get("remember", True))
        return response


class LogoutView(PublicView):
    def post(self, request):
        response = Response({"detail": "Logged out."})
        account = str(request.data.get("account") or "")
        if account:
            response.delete_cookie(refresh_cookie_name(account), **COOKIE_SCOPE)
        return response


class MeView(APIView):
    def get(self, request):
        return Response(session_payload(request.user))

    def patch(self, request):
        """Fills in a missing college once. Changing it would open other colleges' events."""
        profile = getattr(request.user, "student_profile", None)
        if not profile or profile.college:
            raise exceptions.PermissionDenied("Your college is already set.")
        serializer = MissingDetailsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile.college = serializer.validated_data["college"]
        profile.save(update_fields=["college", "updated_at"])
        return Response(session_payload(request.user))


def instructor_accounts():
    """Only instructors: these endpoints can never touch an admin or a learner."""
    return User.objects.filter(portal="management", role="instructor").select_related("management_profile")


class ManagementUsersView(APIView):
    """Read-only directory of everyone in the management tables."""

    permission_classes = [IsAdmin]

    def get(self, request):
        users = User.objects.filter(portal="management").select_related("management_profile")
        return Response([session_payload(user) for user in users.order_by("-created_at")])


class OrganizationsView(APIView):
    """Everyone who signed up through the Organization portal."""

    permission_classes = [IsAdmin]

    def get(self, request):
        users = User.objects.filter(portal="institution").select_related("institution_profile")
        return Response([session_payload(user) for user in users.order_by("-created_at")])


class InstructorsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response([session_payload(user) for user in instructor_accounts()])

    def post(self, request):
        serializer = InstructorCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(session_payload(serializer.save()), status=status.HTTP_201_CREATED)


class InstructorPasswordView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, user_id):
        user = get_object_or_404(instructor_accounts(), pk=user_id)
        serializer = NewPasswordSerializer(data=request.data, context={"user": user})
        serializer.is_valid(raise_exception=True)
        user.set_password(serializer.validated_data["password"])  # stored hashed, never as typed
        user.save(update_fields=["password", "updated_at"])
        return Response({"detail": "Password updated."})


class InstructorDetailView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, user_id):
        serializer = ActiveStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(instructor_accounts(), pk=user_id)
        user.is_active = serializer.validated_data["is_active"]
        user.save(update_fields=["is_active", "updated_at"])
        return Response(session_payload(user))

    def delete(self, request, user_id):
        get_object_or_404(instructor_accounts(), pk=user_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
