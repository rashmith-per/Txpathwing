import uuid

from django.conf import settings
from django.db import models

from shared.domain.choices import choices
from shared.domain.student_details import YEARS_OF_STUDY

from ...domain.programs import PROGRAMS

class Application(models.Model):
    """One student's application for one of the internship programs."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    program = models.CharField(max_length=10, choices=list(PROGRAMS.items()))
    full_name = models.CharField(max_length=150)
    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=15)
    college = models.CharField(max_length=150)
    department = models.CharField(max_length=100)
    year_of_study = models.CharField(max_length=20, choices=choices(*YEARS_OF_STUDY))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "internship_applications"
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["user", "program"], name="one_application_per_program")]
