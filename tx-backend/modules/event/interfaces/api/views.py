from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from modules.learner import public as learners
from modules.organization import public as organizations
from security.public import IsAdmin, IsStudent
from shared.interfaces.errors import DomainErrorsMixin
from shared.interfaces.fields import StudentDetailsSerializer

from ...container import event_registrations
from ...domain.rules import unique_names
from ...infrastructure.persistence.repositories import events_for_student, public_events
from ...models import Event
from .serializers import EventSerializer, PublicEventSerializer, StudentEventSerializer


class AdminList(generics.ListCreateAPIView):
    permission_classes = [IsAdmin]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AdminDetail(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdmin]


class PublicEventList(generics.ListAPIView):
    """Events for the website, readable without signing in. Drafts and college-only events stay private."""

    authentication_classes = []
    permission_classes = []
    queryset = public_events()
    serializer_class = PublicEventSerializer


class StudentEventList(generics.ListAPIView):
    """A student's events, each marked if they have already registered."""

    permission_classes = [IsStudent]
    serializer_class = StudentEventSerializer

    def get_queryset(self):
        return events_for_student(self.request.user)

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "registered": event_registrations.registered_ids(self.request.user)}


class EventAudiences(APIView):
    """What an admin can restrict an event to: registered organizations and students' colleges."""

    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(unique_names([*organizations.names(), *learners.colleges()]))


class EventList(AdminList):
    queryset = Event.objects.all()
    serializer_class = EventSerializer


class EventDetail(AdminDetail):
    queryset = Event.objects.all()
    serializer_class = EventSerializer


class StudentRegistration(DomainErrorsMixin, APIView):
    """GET fills in the form; POST saves it into the table for that type of event."""

    permission_classes = [IsStudent]

    def get(self, request, pk):
        event, registered, closed, details = event_registrations.form(request.user, pk)
        return Response({
            "event": {"id": str(event.id), "title": event.title, "type": event.type,
                      "date": event.date, "venue": event.venue, "mode": event.mode},
            "registered": registered,
            "closed": closed,
            "details": details,
        })

    def post(self, request, pk):
        answers = StudentDetailsSerializer(data=request.data)
        answers.is_valid(raise_exception=True)
        event_registrations.register(request.user, pk, answers.validated_data)
        return Response({"detail": "Registered."}, status=201)


class RegistrationList(APIView):
    """Everyone who registered, from all four tables, for administrators."""

    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(event_registrations.everyone())
