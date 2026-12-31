"""Sign in, change password, and the accounts each role manages: admins > instructors > students."""

from django.shortcuts import get_object_or_404
from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from .authentication import IsAdmin, IsInstructor, issue_token
from .models import Admin, Instructor, Student, SuperAdmin
from .serializers import (
    AccountChangeSerializer, ChangePasswordSerializer, LoginSerializer, NewAccountSerializer,
    NewInstructorSerializer, account_data,
)
from .services import create_account

SITE_ACCOUNTS = {model.role: model for model in (Admin, Instructor, Student)}
WRONG = "Wrong username or password."


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class PasswordThrottle(UserRateThrottle):
    scope = "password"

    def get_cache_key(self, request, view):
        # Ids repeat from table to table, so the role is part of the key.
        return self.cache_format % {"scope": self.scope, "ident": f"{request.user.role}-{request.user.pk}"}


def session(account):
    return Response({"token": issue_token(account), "user": account_data(account)})


def sign_in(request, model):
    form = LoginSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    name = form.validated_data["username"].strip()
    password = form.validated_data["password"]
    account = model and model.objects.filter(Q(email__iexact=name) | Q(public_id__iexact=name), is_active=True).first()
    if not account:
        SuperAdmin().set_password(password)  # the same work either way, so timing does not reveal accounts
        raise AuthenticationFailed(WRONG)
    if not account.check_password(password):
        raise AuthenticationFailed(WRONG)
    return session(account)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    """The website: the chosen tab decides which table is looked in."""
    return sign_in(request, SITE_ACCOUNTS.get(str(request.data.get("role"))))


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def superadmin_login(request):
    return sign_in(request, SuperAdmin)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(account_data(request.user))


@api_view(["GET"])
def organization(request):
    """The caller's own organization, for the logo on their dashboard. Kept out of account lists: logos are large."""
    mine = getattr(request.user, "organization", None)
    return Response({"name": mine.name, "logo": mine.logo} if mine else {"name": "", "logo": ""})


@api_view(["POST"])
@permission_classes([IsAuthenticated])  # not SignedIn: this is how the emailed password gets replaced
@throttle_classes([PasswordThrottle])
def change_password(request):
    account = request.user
    form = ChangePasswordSerializer(data=request.data, context={"account": account})
    form.is_valid(raise_exception=True)
    account.set_password(form.validated_data["new_password"])
    account.must_change_password = False
    account.token_version += 1  # other sessions end; this one gets a new token
    account.save(update_fields=["password", "must_change_password", "token_version"])
    return session(account)


def list_or_create(request, model, mine, serializer):
    if request.method == "GET":
        rows = mine.select_related("organization").order_by("-created_at")
        return Response([account_data(row) for row in rows])
    form = serializer(data=request.data)
    form.is_valid(raise_exception=True)
    account = create_account(
        model, organization=request.user.organization, created_by=request.user, **form.validated_data
    )
    return Response(account_data(account), status=201)


def change_or_delete(request, mine, pk):
    account = get_object_or_404(mine, pk=pk)
    if request.method == "DELETE":
        account.delete()
        return Response(status=204)
    form = AccountChangeSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    changes = form.validated_data
    if "password" in changes:
        account.set_password(changes["password"])
        account.must_change_password = True  # someone else knows it
    account.is_active = changes.get("is_active", account.is_active)
    account.token_version += 1
    account.save()
    return Response(account_data(account))


def instructors_of(admin):
    return Instructor.objects.filter(organization=admin.organization)


def students_of(instructor):
    return Student.objects.filter(organization=instructor.organization, created_by=instructor)


@api_view(["GET", "POST"])
@permission_classes([IsAdmin])
def instructors(request):
    return list_or_create(request, Instructor, instructors_of(request.user), NewInstructorSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAdmin])
def instructor(request, pk):
    return change_or_delete(request, instructors_of(request.user), pk)


@api_view(["GET", "POST"])
@permission_classes([IsInstructor])
def students(request):
    return list_or_create(request, Student, students_of(request.user), NewAccountSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsInstructor])
def student(request, pk):
    return change_or_delete(request, students_of(request.user), pk)
