import uuid

from django.conf import settings
from django.db import models

from shared.domain.choices import choices

# The Careers page filters by these, so an opening is posted with one of them.
DEPARTMENTS = ("Technology", "Training", "Sales & Marketing", "Student Success", "Design", "Operations")
EMPLOYMENT_TYPES = ("Full Time", "Part Time", "Internship", "Contract")
EXPERIENCE_LEVELS = ("Fresher / Student", "0-2 Years", "1-3 Years", "2-4 Years", "2-5 Years", "5+ Years")


class Opening(models.Model):
    """A job the admin posted on the Careers page."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=150)
    department = models.CharField(max_length=30, choices=choices(*DEPARTMENTS))
    location = models.CharField(max_length=100)
    employment_type = models.CharField(max_length=20, choices=choices(*EMPLOYMENT_TYPES))
    experience = models.CharField(max_length=20, choices=choices(*EXPERIENCE_LEVELS))
    description = models.CharField(max_length=300)
    about_role = models.TextField(blank=True, default="")
    skills = models.JSONField(default=list)
    responsibilities = models.JSONField(default=list, blank=True)
    requirements = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "openings"
        ordering = ["-created_at"]


class JobApplication(models.Model):
    """A student's application for an opening. It is kept when the opening is taken down."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    opening = models.ForeignKey(Opening, null=True, on_delete=models.SET_NULL, related_name="applications")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    job_title = models.CharField(max_length=150)
    full_name = models.CharField(max_length=150)
    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=15, blank=True, default="")
    college = models.CharField(max_length=150, blank=True, default="")
    resume = models.BinaryField(null=True, blank=True)
    resume_name = models.CharField(max_length=150, blank=True, default="")
    resume_type = models.CharField(max_length=100, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_applications"
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["user", "opening"], name="one_application_per_opening")]
