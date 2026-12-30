from django.conf import settings
from django.db import models

from shared.infrastructure.models import Timestamped


class InstitutionProfile(Timestamped):
    class Category(models.TextChoices):
        INSTITUTION = "institution", "Institution"
        ORGANIZATION = "organization", "Organization"
        COMPANY = "company", "Company"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, models.CASCADE, primary_key=True, related_name="institution_profile"
    )
    contact_name = models.CharField(max_length=150)
    entity_name = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.INSTITUTION)
    logo_url = models.TextField(blank=True, default="")

    class Meta:
        db_table = "registered_organizations"
