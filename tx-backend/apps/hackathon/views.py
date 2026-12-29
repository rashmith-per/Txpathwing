from django.utils import timezone
from rest_framework import generics
from rest_framework.response import Response

from apps.accounts.permissions import IsAdmin, IsStudent

from .models import Registration
from .serializers import RegistrationStepSerializer, TeamSerializer, missing_answers

SUBMITTED = "This registration has already been submitted and can no longer be changed."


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


class RegistrationSubmit(OwnRegistrations, generics.GenericAPIView):
    def post(self, request, pk):
        registration = self.get_object()
        if not registration.submitted_at:
            missing = missing_answers(registration)
            if missing:
                return Response({"detail": f"Please complete: {', '.join(missing)}."}, status=400)
            # Answers left over from the other participation type are dropped.
            if registration.participant_type == "team":
                registration.student = {}
            else:
                registration.lead, registration.members = {}, []
            registration.submitted_at = timezone.now()
            registration.save()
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
