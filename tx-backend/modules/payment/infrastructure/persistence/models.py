import uuid

from django.conf import settings
from django.db import models


def account_link():
    return models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")


class Payment(models.Model):
    """One Razorpay order: what a student set out to buy, and whether it was paid."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = account_link()
    razorpay_order_id = models.CharField(max_length=60, unique=True)
    razorpay_payment_id = models.CharField(max_length=60, blank=True, default="")
    amount_paise = models.PositiveIntegerField()
    items = models.JSONField()  # [{"course_id", "title", "amount_paise"}] as priced when ordered
    status = models.CharField(max_length=10, default="created", choices=[("created", "Created"), ("paid", "Paid")])
    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "payments"
        ordering = ["-created_at"]
