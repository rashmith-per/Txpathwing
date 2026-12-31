"""One table for each kind of account. The username is the email address."""

from django.contrib.auth.base_user import AbstractBaseUser
from django.db import models


class Account(AbstractBaseUser):
    public_id = models.CharField(max_length=12, unique=True)
    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    must_change_password = models.BooleanField(default=True)  # until the emailed password is replaced
    token_version = models.PositiveIntegerField(default=0)  # raising it signs the account out everywhere
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    role = ""  # set by each kind below
    label = ""
    id_prefix = ""

    class Meta:
        abstract = True


class SuperAdmin(Account):
    """Inserted by SQL (see the superadmin_query command), so no forced password change."""

    role, label, id_prefix = "super_admin", "Super admin", "TXS"
    must_change_password = models.BooleanField(default=False)

    class Meta:
        db_table = "super_admins"


class Admin(Account):
    role, label, id_prefix = "admin", "Organization admin", "TXA"
    organization = models.ForeignKey("organizations.Organization", on_delete=models.CASCADE, related_name="admins")

    class Meta:
        db_table = "admins"


class Instructor(Account):
    role, label, id_prefix = "instructor", "Instructor", "TXI"
    organization = models.ForeignKey("organizations.Organization", on_delete=models.CASCADE, related_name="instructors")
    created_by = models.ForeignKey(Admin, null=True, blank=True, on_delete=models.SET_NULL, related_name="instructors")
    details = models.JSONField(default=dict, blank=True)  # department, city and so on

    class Meta:
        db_table = "instructors"


class Student(Account):
    role, label, id_prefix = "student", "Student", "TXL"
    organization = models.ForeignKey("organizations.Organization", on_delete=models.CASCADE, related_name="students")
    created_by = models.ForeignKey(Instructor, null=True, blank=True, on_delete=models.SET_NULL, related_name="students")

    class Meta:
        db_table = "students"


ACCOUNTS = {model.role: model for model in (SuperAdmin, Admin, Instructor, Student)}


def email_taken(email):
    """One email, one account, whichever table it is in."""
    return any(model.objects.filter(email__iexact=email).exists() for model in ACCOUNTS.values())
