from rest_framework import generics
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from modules.learner.public import known_details
from security.public import IsAdmin, IsStudent
from shared.interfaces.uploads import data_url, read_resume

from ...models import JobApplication, Opening
from .serializers import JobApplicationSerializer, OpeningSerializer


class OpeningList(generics.ListCreateAPIView):
    """Anyone reads the openings; only the admin posts one."""

    queryset = Opening.objects.all()
    serializer_class = OpeningSerializer

    def get_authenticators(self):
        # A visitor with an old token must still be able to read the Careers page.
        return [] if self.request.method == "GET" else super().get_authenticators()

    def get_permissions(self):
        return [AllowAny() if self.request.method == "GET" else IsAdmin()]


class OpeningDelete(generics.DestroyAPIView):
    queryset = Opening.objects.all()
    permission_classes = [IsAdmin]


class Apply(APIView):
    """Sends the student's details and resume for one opening. Applying again keeps the first application."""

    permission_classes = [IsStudent]
    parser_classes = [MultiPartParser]

    def post(self, request, pk):
        opening = generics.get_object_or_404(Opening, pk=pk)
        data, content_type, name = read_resume(request)
        details = known_details(request.user)
        _, created = JobApplication.objects.get_or_create(
            user=request.user,
            opening=opening,
            defaults={"job_title": opening.title, "resume": data, "resume_name": name, "resume_type": content_type,
                      **{field: details[field] for field in ("full_name", "email", "phone", "college")}},
        )
        return Response({"detail": "Application sent."}, status=201 if created else 200)


class AppliedOpenings(APIView):
    """The openings this student has already applied for."""

    permission_classes = [IsStudent]

    def get(self, request):
        return Response(JobApplication.objects.filter(user=request.user).values_list("opening_id", flat=True))


class ApplicationList(generics.ListAPIView):
    queryset = JobApplication.objects.defer("resume")
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAdmin]


class ApplicationResume(APIView):
    """Resumes are private: only the admin can fetch one, and never by a public address."""

    permission_classes = [IsAdmin]

    def get(self, request, pk):
        row = generics.get_object_or_404(JobApplication.objects.exclude(resume_name=""), pk=pk)
        return Response({"name": row.resume_name, "data": data_url(row.resume, row.resume_type)})
