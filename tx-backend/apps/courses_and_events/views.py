from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import SAFE_METHODS
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import InstitutionProfile, StudentProfile
from apps.accounts.permissions import IsAdmin, IsStudent, allow_roles

from .models import Course, Event
from .serializers import CourseSerializer, EventSerializer, PublicCourseSerializer, PublicEventSerializer


class AdminList(generics.ListCreateAPIView):
    permission_classes = [IsAdmin]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AdminDetail(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdmin]


class CourseAccess:
    """Admins manage every course. Instructors read theirs; students read the upcoming ones."""

    serializer_class = CourseSerializer

    def get_permissions(self):
        reading = self.request.method in SAFE_METHODS
        return [(allow_roles("admin", "instructor", "student") if reading else IsAdmin)()]

    def get_queryset(self):
        courses = Course.objects.all()
        user = self.request.user
        if user.role == "admin":
            return courses
        if user.role == "instructor":
            return courses.filter(assigned_instructor=user)
        return courses.filter(status="Upcoming")


class CourseList(CourseAccess, AdminList):
    pass


class CourseDetail(CourseAccess, AdminDetail):
    pass


class PublicCourses:
    """The website's course catalogue: readable without signing in."""

    authentication_classes = []
    permission_classes = []
    queryset = Course.objects.all()
    serializer_class = PublicCourseSerializer


class PublicCourseList(PublicCourses, generics.ListAPIView):
    pass


class PublicCourseDetail(PublicCourses, generics.RetrieveAPIView):
    pass


class PublicEventList(generics.ListAPIView):
    """Events for the website, readable without signing in. Drafts and college-only events stay private."""

    authentication_classes = []
    permission_classes = []
    queryset = Event.objects.exclude(status="Draft").filter(audience="")
    serializer_class = PublicEventSerializer


class StudentEventList(generics.ListAPIView):
    """A student's events: those for everyone, and those for their own college."""

    permission_classes = [IsStudent]
    serializer_class = PublicEventSerializer

    def get_queryset(self):
        profile = getattr(self.request.user, "student_profile", None)
        mine = Q(audience="")
        if profile and profile.college:
            mine |= Q(audience__iexact=" ".join(profile.college.split()))
        return Event.objects.exclude(status="Draft").filter(mine)


class OrganizationNames(APIView):
    """Registered organizations, offered while a student types their college at sign-up."""

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response(sorted(set(InstitutionProfile.objects.values_list("entity_name", flat=True)), key=str.lower))


class EventAudiences(APIView):
    """What an admin can restrict an event to: registered organizations and students' colleges."""

    permission_classes = [IsAdmin]

    def get(self, request):
        names = [
            *InstitutionProfile.objects.values_list("entity_name", flat=True),
            *StudentProfile.objects.exclude(college="").values_list("college", flat=True),
        ]
        unique = {" ".join(name.split()).lower(): " ".join(name.split()) for name in reversed(names)}
        return Response(sorted(unique.values(), key=str.lower))


class EventList(AdminList):
    queryset = Event.objects.all()
    serializer_class = EventSerializer


class EventDetail(AdminDetail):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
