from django.conf import settings
from django.db import models

from shared.infrastructure.models import Timestamped


class ManagementProfile(Timestamped):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, models.CASCADE, primary_key=True, related_name="management_profile"
    )
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15, blank=True, default="")
    department = models.CharField(max_length=100, blank=True, default="")
    designation = models.CharField(max_length=100, blank=True, default="")
    organization = models.CharField(max_length=150, blank=True, default="")
    specialization = models.CharField(max_length=200, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    photo = models.BinaryField(null=True, blank=True)
    photo_type = models.CharField(max_length=20, blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="created_management_profiles"
    )

    class Meta:
        db_table = "management_profiles"
