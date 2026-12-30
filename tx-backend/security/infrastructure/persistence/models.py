import uuid

from django.contrib.auth.base_user import AbstractBaseUser
from django.db import models

from shared.infrastructure.models import Timestamped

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


class RevokedSession(models.Model):
    """A login that was signed out. Its tokens are refused until they would have expired anyway."""

    sid = models.CharField(max_length=32, primary_key=True)
    expires_at = models.DateTimeField()

    class Meta:
        db_table = "revoked_sessions"
