"""Opening payment orders and finding out whether they were paid."""

import logging
import uuid
from datetime import datetime, timedelta, timezone

from shared.domain.exceptions import NotFound, rejected

from ..domain.exceptions import PaymentNotSetUp, PaymentServiceError
from ..events import PaymentVerified

logger = logging.getLogger(__name__)


def _now():
    return datetime.now(timezone.utc)


class Payments:
    def __init__(self, store, gateway, unit_of_work, publish):
        self.store, self.gateway, self.unit_of_work, self.publish = store, gateway, unit_of_work, publish

    def open_order(self, user, amount_paise, items):
        """Returns what the browser needs to show the payment window."""
        if not self.gateway.configured():
            raise PaymentNotSetUp()
        order = self.gateway.create_order(amount_paise, uuid.uuid4().hex)
        self.store.create(user, order["id"], amount_paise, items)
        return {"order_id": order["id"], "amount": amount_paise, "currency": "INR", "key_id": self.gateway.key_id()}

    def confirm(self, user, order_id, payment_id, signature):
        payment = self.store.find(user, order_id)
        if not payment or not self.gateway.configured():
            raise NotFound("This order was not found.")
        if not self.gateway.signature_is_valid(order_id, payment_id, signature):
            raise rejected("The payment could not be verified.")
        self.fulfil(payment.pk, payment_id)

    def fulfil(self, payment_pk, razorpay_payment_id=""):
        """Marks an order paid and announces it, once."""
        with self.unit_of_work():
            payment = self.store.lock(payment_pk)
            if payment.status == "paid":
                return
            self.store.mark_paid(payment, razorpay_payment_id, _now())
            self.publish(PaymentVerified(payment.user, payment.pk, payment.items))

    def settle_unfinished(self, user):
        """Catches a payment whose confirmation never arrived, e.g. the browser was closed."""
        if not self.gateway.configured():
            return
        for payment in self.store.unfinished(user, _now() - timedelta(days=3), 5):
            try:
                if self.gateway.fetch_order(payment.razorpay_order_id).get("status") == "paid":
                    self.fulfil(payment.pk)
            except PaymentServiceError:
                logger.warning("Could not check payment order %s", payment.razorpay_order_id)
                return
