"""The only calls made to Razorpay. Keys come from .env; no student details are sent from here."""

import base64
import hashlib
import hmac
import json
import urllib.request

from django.conf import settings

from ...domain.exceptions import PaymentServiceError

API = "https://api.razorpay.com/v1"


def configured():
    return bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)


def key_id():
    return settings.RAZORPAY_KEY_ID


def _call(path, body=None):
    token = base64.b64encode(f"{settings.RAZORPAY_KEY_ID}:{settings.RAZORPAY_KEY_SECRET}".encode()).decode()
    request = urllib.request.Request(
        API + path,
        data=None if body is None else json.dumps(body).encode(),
        headers={"Authorization": f"Basic {token}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            return json.load(response)
    except (OSError, ValueError) as error:
        raise PaymentServiceError() from error


def create_order(amount_paise, receipt):
    return _call("/orders", {"amount": amount_paise, "currency": "INR", "receipt": receipt})


def fetch_order(order_id):
    return _call(f"/orders/{order_id}")


def signature_is_valid(order_id, payment_id, signature):
    """Proof from Razorpay's checkout that this payment really was made for this order."""
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected.encode(), signature.encode())
