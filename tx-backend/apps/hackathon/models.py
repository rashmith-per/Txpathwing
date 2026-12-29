import secrets
import uuid

from django.conf import settings
from django.db import models

# One column per step of the registration form.
SECTIONS = ("lead", "student", "technology", "challenge", "idea", "experience", "institution", "declaration")
ROUNDS = ("round1", "round2", "round3")


def new_registration_id():
    return f"TX-REG-{secrets.token_hex(4).upper()}"


class Registration(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    registration_id = models.CharField(max_length=20, unique=True, default=new_registration_id, editable=False)
    # The student account that filled it in; empty on rows made before accounts were required.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="hackathon_registrations"
    )
    participant_type = models.CharField(
        max_length=12, choices=[("team", "Team"), ("individual", "Individual")]
    )

    lead = models.JSONField(default=dict, blank=True)
    members = models.JSONField(default=list, blank=True)
    student = models.JSONField(default=dict, blank=True)
    technology = models.JSONField(default=dict, blank=True)
    challenge = models.JSONField(default=dict, blank=True)
    idea = models.JSONField(default=dict, blank=True)
    experience = models.JSONField(default=dict, blank=True)
    institution = models.JSONField(default=dict, blank=True)
    declaration = models.JSONField(default=dict, blank=True)

    submitted_at = models.DateTimeField(null=True, blank=True)  # empty while still being filled in

    # Set by administrators from the hackathon dashboard.
    verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(null=True, blank=True)
    attendance = models.CharField(max_length=10, blank=True, default="")
    round1 = models.JSONField(null=True, blank=True)
    round2 = models.JSONField(null=True, blank=True)
    round3 = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "hackathon"
        ordering = ["-submitted_at", "-created_at"]
