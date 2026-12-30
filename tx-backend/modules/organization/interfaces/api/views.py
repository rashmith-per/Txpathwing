from rest_framework.response import Response
from rest_framework.views import APIView

from security import public as security

from ... import public as organizations
from .serializers import InstitutionRegisterSerializer


class InstitutionRegisterView(security.RegisterView):
    serializer_class = InstitutionRegisterSerializer


class OrganizationsView(APIView):
    """Everyone who signed up through the Organization portal."""

    permission_classes = [security.IsAdmin]

    def get(self, request):
        users = security.users(portal="institution").select_related("institution_profile")
        return Response([security.session_payload(user) for user in users.order_by("-created_at")])


class OrganizationNames(APIView):
    """Registered organizations, offered while a student types their college at sign-up."""

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response(sorted(set(organizations.names()), key=str.lower))
