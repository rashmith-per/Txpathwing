"""The website sends a request; the super admin approves it and manages admins."""

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import api_view, parser_classes, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from modules.accounts.authentication import IsSuperAdmin
from modules.accounts.models import Admin
from modules.accounts.serializers import AccountChangeSerializer, NewAccountSerializer, account_data
from modules.accounts.services import create_account

from .models import Organization
from .serializers import JoinRequestSerializer, OrganizationSerializer


class JoinThrottle(AnonRateThrottle):
    scope = "join"


@api_view(["POST"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser])
@throttle_classes([JoinThrottle])
def join(request):
    form = JoinRequestSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    Organization.objects.create(**form.validated_data)
    return Response({"detail": "Request received."}, status=201)


@api_view(["GET"])
@permission_classes([IsSuperAdmin])
def organizations(request):
    Organization.training_centre()
    rows = Organization.objects.prefetch_related("admins").order_by("-created_at")
    return Response(OrganizationSerializer(rows, many=True).data)


def pending(pk):
    """Locked until the decision is saved, so two clicks cannot create two admins."""
    organization = get_object_or_404(Organization.objects.select_for_update(), pk=pk)
    if organization.status != Organization.Status.PENDING:
        raise ValidationError({"detail": "This request has already been decided."})
    return organization


def decide(organization, status):
    organization.status = status
    organization.decided_at = timezone.now()
    organization.save(update_fields=["status", "decided_at"])
    return Response(OrganizationSerializer(organization).data)


@api_view(["POST"])
@permission_classes([IsSuperAdmin])
def approve(request, pk):
    """Approves and emails the admin's ID, username and password. Nothing changes if the email fails."""
    with transaction.atomic():
        organization = pending(pk)
        create_account(
            Admin, email=organization.email, full_name=organization.name,
            phone=organization.phone, organization=organization,
        )
        return decide(organization, Organization.Status.APPROVED)


@api_view(["POST"])
@permission_classes([IsSuperAdmin])
def reject(request, pk):
    with transaction.atomic():
        return decide(pending(pk), Organization.Status.REJECTED)


@api_view(["POST"])
@permission_classes([IsSuperAdmin])
def add_admin(request, pk):
    """Another admin for an approved organization, such as the TX Pathwing training centre."""
    organization = get_object_or_404(Organization, pk=pk, status=Organization.Status.APPROVED)
    form = NewAccountSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    account = create_account(Admin, organization=organization, **form.validated_data)
    return Response(account_data(account), status=201)


@api_view(["PATCH"])
@permission_classes([IsSuperAdmin])
def admin_account(request, pk):
    account = get_object_or_404(Admin, pk=pk)
    form = AccountChangeSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    account.is_active = form.validated_data.get("is_active", account.is_active)
    account.token_version += 1
    account.save(update_fields=["is_active", "token_version"])
    return Response(account_data(account))
