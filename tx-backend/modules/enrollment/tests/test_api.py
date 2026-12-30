import hashlib
import hmac
from unittest import mock

from django.test import override_settings
from rest_framework.test import APITestCase

from modules.catalog import public as catalog
from modules.catalog.domain.pricing import price_in_paise
from modules.course.models import Course
from modules.payment.models import Payment
from security.models import User

from ..models import Enrollment

PASSWORD = "Str0ng!Passw0rd"
KEYS = {"RAZORPAY_KEY_ID": "rzp_test_id", "RAZORPAY_KEY_SECRET": "test-secret"}


def signature(order_id, payment_id):
    return hmac.new(b"test-secret", f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()


@override_settings(**KEYS)
class EnrollmentTests(APITestCase):
    def setUp(self):
        User.objects.create_user(email="s@example.com", password=PASSWORD, portal="student", role="student")
        token = self.client.post(
            "/api/v1/auth/login/", {"email": "s@example.com", "password": PASSWORD, "portal": "student"}, format="json"
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.free = Course.objects.create(title="Free course")
        catalog.set_price(self.free.id, "Free")
        self.paid = Course.objects.create(title="Paid course")
        catalog.set_price(self.paid.id, "₹4,999")

    def post(self, path, body):
        return self.client.post(f"/api/v1/student/{path}", body, format="json")

    def test_prices(self):
        self.assertEqual(
            [price_in_paise(p) for p in ("", "Free", "0", "4999", "\u20b94,999.50", "On request")],
            [0, 0, 0, 499900, 499950, None],
        )

    def test_free_courses_join_at_once_and_paid_ones_do_not(self):
        self.assertEqual(self.post("enrollments/", {"course_id": self.free.id}).status_code, 201)
        self.assertEqual(self.post("enrollments/", {"course_id": self.paid.id}).status_code, 400)
        rows = self.client.get("/api/v1/student/enrollments/").data
        self.assertEqual([r["title"] for r in rows], ["Free course"])

    @mock.patch("modules.payment.infrastructure.gateways.razorpay.fetch_order", return_value={"status": "created"})
    @mock.patch("modules.payment.infrastructure.gateways.razorpay.create_order", return_value={"id": "order_1"})
    def test_a_course_is_given_only_for_a_verified_payment(self, create_order, fetch_order):
        order = self.post("checkout/", {"course_ids": [self.paid.id], "amount": 1}).data
        self.assertEqual((order["order_id"], order["amount"], order["key_id"]), ("order_1", 499900, "rzp_test_id"))
        confirmation = {"razorpay_order_id": "order_1", "razorpay_payment_id": "pay_1", "razorpay_signature": "0" * 64}
        self.assertEqual(self.post("checkout/verify/", confirmation).status_code, 400)
        self.assertFalse(Enrollment.objects.exists())

        confirmation["razorpay_signature"] = signature("order_1", "pay_1")
        for _ in range(2):  # a repeated confirmation changes nothing
            self.assertEqual(self.post("checkout/verify/", confirmation).status_code, 200)
        enrollment = Enrollment.objects.get()
        self.assertEqual((enrollment.course, enrollment.amount_paise), (self.paid, 499900))
        self.assertEqual(Payment.objects.get().status, "paid")
        self.assertEqual(self.post("checkout/", {"course_ids": [self.paid.id]}).status_code, 400)

    @mock.patch("modules.payment.infrastructure.gateways.razorpay.create_order", return_value={"id": "order_2"})
    def test_a_payment_without_confirmation_is_picked_up_later(self, create_order):
        self.post("checkout/", {"course_ids": [self.paid.id]})
        with mock.patch("modules.payment.infrastructure.gateways.razorpay.fetch_order", return_value={"status": "paid"}):
            rows = self.client.get("/api/v1/student/enrollments/").data
        self.assertEqual([r["title"] for r in rows], ["Paid course"])

    @override_settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET="")
    def test_without_keys_nothing_is_sold(self):
        self.assertEqual(self.post("checkout/", {"course_ids": [self.paid.id]}).status_code, 503)
        self.assertFalse(Enrollment.objects.exists())
