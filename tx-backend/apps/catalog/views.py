from rest_framework import generics
from rest_framework.permissions import SAFE_METHODS

from apps.accounts.permissions import IsAdmin, allow_roles

from .models import Course, Event
from .serializers import CourseSerializer, EventSerializer, PublicCourseSerializer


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


class EventList(AdminList):
    queryset = Event.objects.all()
    serializer_class = EventSerializer


class EventDetail(AdminDetail):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
