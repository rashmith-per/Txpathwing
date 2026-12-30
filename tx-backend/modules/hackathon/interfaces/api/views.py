from django.utils import timezone
from rest_framework import generics
from rest_framework.response import Response

from security.public import IsAdmin, IsStudent
from shared.interfaces.errors import DomainErrorsMixin

from ...application.submission import submit
from ...domain.rules import SUBMITTED
from ...models import Registration
from .serializers import RegistrationStepSerializer, TeamSerializer


class OwnRegistrations:
    """Participants sign in as students, and can only reach what they filled in themselves."""

    permission_classes = [IsStudent]
    serializer_class = RegistrationStepSerializer

    def get_queryset(self):
        return Registration.objects.filter(user=self.request.user)


class RegistrationCreate(OwnRegistrations, generics.CreateAPIView):
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class RegistrationUpdate(OwnRegistrations, generics.UpdateAPIView):
    http_method_names = ["patch", "options"]

    def update(self, request, *args, **kwargs):
        if self.get_object().submitted_at:
            return Response({"detail": SUBMITTED}, status=409)
        return super().update(request, *args, **kwargs)


class RegistrationSubmit(DomainErrorsMixin, OwnRegistrations, generics.GenericAPIView):
    def post(self, request, pk):
        registration = self.get_object()
        submit(registration, timezone.now())
        return Response({"registration_id": registration.registration_id})


class TeamList(generics.ListAPIView):
    permission_classes = [IsAdmin]
    serializer_class = TeamSerializer
    queryset = Registration.objects.filter(submitted_at__isnull=False)


class TeamDetail(generics.UpdateAPIView):
    permission_classes = [IsAdmin]
    serializer_class = TeamSerializer
    queryset = Registration.objects.filter(submitted_at__isnull=False)
    http_method_names = ["patch", "options"]
