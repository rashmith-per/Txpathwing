from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from security import public as security
from shared.interfaces.own_profile import OwnPhotoView, OwnProfileView

from .serializers import OwnStudentProfileSerializer, StudentRegisterSerializer, announce_change


class StudentRegisterView(security.RegisterView):
    serializer_class = StudentRegisterSerializer


class StudentStatusView(APIView):
    """Deactivates or restores a student. A deactivated account is signed out and cannot sign in."""

    permission_classes = [security.IsAdmin]

    def patch(self, request, user_id):
        serializer = security.ActiveStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(security.users(portal="student", role="student"), pk=user_id)
        security.set_active(user, serializer.validated_data["is_active"])
        return Response(security.session_payload(user))


class MyProfile(OwnProfileView):
    permission_classes = [security.IsStudent]
    attribute, serializer_class = "student_profile", OwnStudentProfileSerializer

    def changed(self, user):
        announce_change(user)


class MyPhoto(OwnPhotoView):
    permission_classes = [security.IsStudent]
    attribute, serializer_class = "student_profile", OwnStudentProfileSerializer
