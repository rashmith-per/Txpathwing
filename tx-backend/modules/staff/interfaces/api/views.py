from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from security import public as security
from shared.application.event_bus import bus
from shared.interfaces.errors import DomainErrorsMixin
from shared.interfaces.own_profile import OwnPhotoView, OwnProfileView

from ...events import InstructorRenamed
from .serializers import InstructorCreateSerializer, OwnInstructorProfileSerializer


def instructor_accounts():
    """Only instructors: these endpoints can never touch an admin or a learner."""
    return security.users(portal="management", role="instructor").select_related("management_profile")


class InstructorsView(DomainErrorsMixin, APIView):
    permission_classes = [security.IsAdmin]

    def get(self, request):
        return Response([security.session_payload(user) for user in instructor_accounts()])

    def post(self, request):
        serializer = InstructorCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(security.session_payload(serializer.save()), status=status.HTTP_201_CREATED)


class InstructorPasswordView(APIView):
    permission_classes = [security.IsAdmin]

    def post(self, request, user_id):
        user = get_object_or_404(instructor_accounts(), pk=user_id)
        serializer = security.NewPasswordSerializer(data=request.data, context={"user": user})
        serializer.is_valid(raise_exception=True)
        security.set_password(user, serializer.validated_data["password"])
        return Response({"detail": "Password updated."})


class InstructorDetailView(APIView):
    permission_classes = [security.IsAdmin]

    def patch(self, request, user_id):
        serializer = security.ActiveStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(instructor_accounts(), pk=user_id)
        security.set_active(user, serializer.validated_data["is_active"])
        return Response(security.session_payload(user))

    def delete(self, request, user_id):
        get_object_or_404(instructor_accounts(), pk=user_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MyProfile(OwnProfileView):
    permission_classes = [security.allow_roles("instructor")]
    attribute, serializer_class = "management_profile", OwnInstructorProfileSerializer

    def changed(self, user):
        bus.publish(InstructorRenamed(user, user.management_profile.full_name))


class MyPhoto(OwnPhotoView):
    permission_classes = [security.allow_roles("instructor")]
    attribute, serializer_class = "management_profile", OwnInstructorProfileSerializer
