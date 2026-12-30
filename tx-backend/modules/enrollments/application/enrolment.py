"""Joining free courses, buying paid ones, and listing what a student holds."""

import logging
import uuid
from datetime import datetime, timedelta, timezone

from shared.domain.exceptions import NotFound, rejected

from ..domain.exceptions import PaymentNotSetUp, PaymentServiceError
from ..domain.pricing import price_in_paise

logger = logging.getLogger(__name__)


def _now():
    return datetime.now(timezone.utc)


def _row(enrollment, course):
    return {
        "course_id": str(course.id) if course else "",
        "title": course.title if course else enrollment.course_title,
        "category": course.category if course else "",
        "instructor": course.instructor if course else "",
        "level": course.level if course else "",
        "duration": course.duration if course else "",
        "amount_paise": enrollment.amount_paise,
        "enrolled_at": enrollment.created_at,
    }


class Enrolment:
    def __init__(self, enrollments, payments, catalog, gateway, unit_of_work):
        self.enrollments, self.payments = enrollments, payments
        self.catalog, self.gateway, self.unit_of_work = catalog, gateway, unit_of_work

    def rows_for(self, user):
        self.settle_unfinished(user)
        mine = self.enrollments.of(user)
        ids = [item.course_id for item in mine if item.course_id]
        courses = {course.id: course for course in self.catalog.courses(ids)}
        return [_row(item, courses.get(item.course_id)) for item in mine]

    def join_free(self, user, course_id):
        course = self.catalog.course(course_id)
        if not course:
            raise NotFound("This course is no longer available.")
        if price_in_paise(course.price) != 0:
            raise rejected("This is a paid course. Add it to your cart to buy it.")
        self._enroll(user, course)

    def checkout(self, user, course_ids):
        """Prices the cart from the database. A cart that costs nothing is enrolled straight away."""
        ids = list(dict.fromkeys(course_ids))
        self.settle_unfinished(user)
        courses = self.catalog.courses(ids)
        if len(courses) != len(ids):
            raise rejected("A course in your cart is no longer available. Remove it and try again.")
        owned = self.enrollments.first_among(user, ids)
        if owned:
            raise rejected(f"You are already enrolled in {owned.course_title}. Remove it from your cart.")
        items = [
            {"course_id": str(c.id), "title": c.title, "amount_paise": price_in_paise(c.price)} for c in courses
        ]
        unpriced = next((item for item in items if item["amount_paise"] is None), None)
        if unpriced:
            raise rejected(f"{unpriced['title']} cannot be bought online yet.")
        total = sum(item["amount_paise"] for item in items)
        if not total:
            for course in courses:
                self._enroll(user, course)
            return {"enrolled": True}
        if not self.gateway.configured():
            raise PaymentNotSetUp()
        order = self.gateway.create_order(total, uuid.uuid4().hex)
        self.payments.create(user, order["id"], total, items)
        return {"order_id": order["id"], "amount": total, "currency": "INR", "key_id": self.gateway.key_id()}

    def confirm(self, user, order_id, payment_id, signature):
        payment = self.payments.find(user, order_id)
        if not payment or not self.gateway.configured():
            raise NotFound("This order was not found.")
        if not self.gateway.signature_is_valid(order_id, payment_id, signature):
            raise rejected("The payment could not be verified.")
        self.fulfil(payment.pk, payment_id)

    def fulfil(self, payment_pk, razorpay_payment_id=""):
        """Gives the student the courses of a paid order, once."""
        with self.unit_of_work():
            payment = self.payments.lock(payment_pk)
            if payment.status == "paid":
                return
            self.payments.mark_paid(payment, razorpay_payment_id, _now())
            for item in payment.items:
                course = self.catalog.course(item["course_id"])
                self._enroll(payment.user, course, item["amount_paise"], payment, item["title"])

    def settle_unfinished(self, user):
        """Catches a payment whose confirmation never arrived, e.g. the browser was closed."""
        if not self.gateway.configured():
            return
        for payment in self.payments.unfinished(user, _now() - timedelta(days=3), 5):
            try:
                if self.gateway.fetch_order(payment.razorpay_order_id).get("status") == "paid":
                    self.fulfil(payment.pk)
            except PaymentServiceError:
                logger.warning("Could not check payment order %s", payment.razorpay_order_id)
                return

    def _enroll(self, user, course, amount_paise=0, payment=None, title=""):
        if course is None:  # deleted between ordering and paying: keep a record of what was bought
            self.enrollments.add_record(user, title, amount_paise, payment)
        else:
            self.enrollments.add_once(user, course.id, course.title, amount_paise, payment)
