import uuid

from django.db import models


class Enquiry(models.Model):
    """A request from the public website: the "Get Quote" form or one of the Contact page forms."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    kind = models.CharField(
        max_length=20, default="quote",
        choices=[("quote", "Get Quote"), ("student", "Student"), ("organization", "Organization"), ("company", "Company")],
    )
    full_name = models.CharField(max_length=150)
    mobile_number = models.CharField(max_length=15)
    email = models.EmailField(max_length=254)
    college_name = models.CharField(max_length=150)
    graduation_year = models.CharField(max_length=10)
    interested_course = models.CharField(max_length=150)
    training_mode = models.CharField(max_length=20)
    preferred_demo_date = models.DateField(null=True, blank=True)
    consent = models.BooleanField()
    details = models.JSONField(default=dict, blank=True)  # a Contact form's other answers, by label

    # Which advertisement or link brought the visitor, if the address said.
    source = models.CharField(max_length=100, blank=True, default="")
    campaign = models.CharField(max_length=100, blank=True, default="")
    medium = models.CharField(max_length=100, blank=True, default="")
    ad_id = models.CharField(max_length=100, blank=True, default="")
    adset_id = models.CharField(max_length=100, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "enquiries"
        ordering = ["-created_at"]
