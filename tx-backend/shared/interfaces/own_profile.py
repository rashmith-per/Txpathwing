"""A signed-in person reads and edits their own profile row and its picture."""

from django.db import transaction
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .uploads import data_url, read_photo


def profile_data(user, serializer_class, attribute):
    profile = getattr(user, attribute)
    return {
        **serializer_class(profile).data,
        "email": user.email,
        "joined": user.created_at,
        "photo": data_url(profile.photo, profile.photo_type),
    }


class OwnProfileView(APIView):
    """Subclasses name the profile (`attribute`, `serializer_class`) and who may use it."""

    attribute = serializer_class = None

    def reply(self, user):
        return Response(profile_data(user, self.serializer_class, self.attribute))

    def get(self, request):
        return self.reply(request.user)

    def patch(self, request):
        serializer = self.serializer_class(getattr(request.user, self.attribute), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():  # the copies kept elsewhere change with it, or not at all
            serializer.save()
            self.changed(request.user)
        return self.reply(request.user)

    def changed(self, user):
        """Subclasses tell whoever keeps a copy of these details."""


class OwnPhotoView(OwnProfileView):
    http_method_names = ["post", "delete", "options"]
    parser_classes = [MultiPartParser]

    def store(self, user, data, content_type):
        profile = getattr(user, self.attribute)
        profile.photo, profile.photo_type = data, content_type
        profile.save(update_fields=["photo", "photo_type", "updated_at"])
        return self.reply(user)

    def post(self, request):
        return self.store(request.user, *read_photo(request))

    def delete(self, request):
        return self.store(request.user, None, "")
