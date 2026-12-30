from rest_framework.response import Response
from rest_framework.views import APIView

from security.public import IsStudent, allow_roles
from shared.interfaces.errors import DomainErrorsMixin

from ...container import enrolment
from .serializers import Cart, Confirmation, CourseId


def valid(serializer_class, data):
    serializer = serializer_class(data=data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


class StudentView(DomainErrorsMixin, APIView):
    permission_classes = [IsStudent]


class Enrollments(StudentView):
    """GET lists the student's courses; POST joins a free one."""

    def get(self, request):
        return Response(enrolment.rows_for(request.user))

    def post(self, request):
        enrolment.join_free(request.user, valid(CourseId, request.data)["course_id"])
        return Response({"detail": "Enrolled."}, status=201)


class Checkout(StudentView):
    """Prices the cart from the database and opens a Razorpay order for it."""

    def post(self, request):
        return Response(enrolment.checkout(request.user, valid(Cart, request.data)["course_ids"]))


class ConfirmPayment(StudentView):
    def post(self, request):
        data = valid(Confirmation, request.data)
        enrolment.confirm(
            request.user, data["razorpay_order_id"], data["razorpay_payment_id"], data["razorpay_signature"]
        )
        return Response({"enrolled": True})


class InstructorEnrollments(APIView):
    """The students on the signed-in instructor's own courses, and nobody else's."""

    permission_classes = [allow_roles("instructor")]

    def get(self, request):
        return Response(enrolment.rows_for_instructor(request.user))
