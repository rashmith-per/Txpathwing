import uuid

from django.contrib.auth.base_user import AbstractBaseUser
from django.db import models

from .managers import UserManager


class Portal(models.TextChoices):
    STUDENT = "student", "Student"
    INSTITUTION = "institution", "Institution"
    MANAGEMENT = "management", "Management"


class Role(models.TextChoices):
    STUDENT = "student", "Student"
    INSTITUTION = "institution", "Institution"
    INSTRUCTOR = "instructor", "Instructor"
    ADMIN = "admin", "Admin"


class Timestamped(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class User(Timestamped, AbstractBaseUser):
    """The only table that holds credentials."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, max_length=254)
    portal = models.CharField(max_length=20, choices=Portal.choices, default=Portal.STUDENT)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT, db_index=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()
        super().save(*args, **kwargs)


def profile_key(name):
    return models.OneToOneField(User, models.CASCADE, primary_key=True, related_name=name)


class StudentProfile(Timestamped):
    user = profile_key("student_profile")
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15, blank=True, default="")
    college = models.CharField(max_length=150, blank=True, default="")
    graduation_year = models.PositiveSmallIntegerField(null=True, blank=True)

    class Meta:
        db_table = "student_profiles"


class InstitutionProfile(Timestamped):
    class Category(models.TextChoices):
        INSTITUTION = "institution", "Institution"
        ORGANIZATION = "organization", "Organization"
        COMPANY = "company", "Company"

    user = profile_key("institution_profile")
    contact_name = models.CharField(max_length=150)
    entity_name = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.INSTITUTION)
    logo_url = models.TextField(blank=True, default="")

    class Meta:
        db_table = "registered_organizations"


class ManagementProfile(Timestamped):
    user = profile_key("management_profile")
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15, blank=True, default="")
    department = models.CharField(max_length=100, blank=True, default="")
    designation = models.CharField(max_length=100, blank=True, default="")
    organization = models.CharField(max_length=150, blank=True, default="")
    specialization = models.CharField(max_length=200, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        User, models.SET_NULL, null=True, blank=True, related_name="created_management_profiles"
    )

    class Meta:
        db_table = "management_profiles"


class RevokedSession(models.Model):
    """A login that was signed out. Its tokens are refused until they would have expired anyway."""

    sid = models.CharField(max_length=32, primary_key=True)
    expires_at = models.DateTimeField()

    class Meta:
        db_table = "revoked_sessions"
