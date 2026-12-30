from rest_framework import generics
from rest_framework.permissions import SAFE_METHODS

from security.public import IsAdmin, allow_roles

from ...infrastructure.persistence.repositories import courses_for
from ...models import Course
from .serializers import CourseSerializer, PublicCourseSerializer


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
        return courses_for(self.request.user)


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
