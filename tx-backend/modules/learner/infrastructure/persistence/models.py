from django.conf import settings
from django.db import models

from shared.infrastructure.models import Timestamped


class StudentProfile(Timestamped):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, models.CASCADE, primary_key=True, related_name="student_profile"
    )
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15, blank=True, default="")
    college = models.CharField(max_length=150, blank=True, default="")
    graduation_year = models.PositiveSmallIntegerField(null=True, blank=True)
    photo = models.BinaryField(null=True, blank=True)
    photo_type = models.CharField(max_length=20, blank=True, default="")

    class Meta:
        db_table = "student_profiles"
