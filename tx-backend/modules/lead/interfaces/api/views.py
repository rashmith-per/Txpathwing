from rest_framework.response import Response
from rest_framework.views import APIView

from security.public import IsAdmin

from ...models import Enquiry
from .serializers import ContactEnquirySerializer, EnquirySerializer
from .throttles import EnquiryLimit


class SendEnquiry(APIView):
    """Anyone may send one; nobody can read them back without an admin account."""

    authentication_classes = []
    permission_classes = []
    throttle_classes = [EnquiryLimit]

    def post(self, request):
        enquiry = EnquirySerializer(data=request.data)
        enquiry.is_valid(raise_exception=True)
        enquiry.save()
        return Response({"detail": "Received."}, status=201)


class SendContactEnquiry(SendEnquiry):
    def post(self, request):
        enquiry = ContactEnquirySerializer(data=request.data)
        enquiry.is_valid(raise_exception=True)
        # These forms have no consent box, so none is recorded.
        Enquiry.objects.create(consent=False, source="contact page", **enquiry.validated_data)
        return Response({"detail": "Received."}, status=201)


class EnquiryList(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(EnquirySerializer(Enquiry.objects.all()[:500], many=True).data)
