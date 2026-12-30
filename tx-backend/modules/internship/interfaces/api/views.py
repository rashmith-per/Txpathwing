from rest_framework.response import Response
from rest_framework.views import APIView

from security.public import IsAdmin, IsStudent
from shared.interfaces.errors import DomainErrorsMixin
from shared.interfaces.fields import StudentDetailsSerializer

from ...container import applications


class Apply(DomainErrorsMixin, APIView):
    """GET fills in the form; POST saves the application."""

    permission_classes = [IsStudent]

    def get(self, request, program):
        return Response(applications.form(request.user, program))

    def post(self, request, program):
        applications.title(program)  # an unknown program is a 404 before the answers are looked at
        answers = StudentDetailsSerializer(data=request.data)
        answers.is_valid(raise_exception=True)
        applications.apply(request.user, program, answers.validated_data)
        return Response({"detail": "Application sent."}, status=201)


class ApplicationList(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(applications.everyone())
