from django.contrib.auth.hashers import make_password
from django.db import IntegrityError, transaction
from django.utils import timezone

from shared.domain.exceptions import Invalid

from ...domain.rules import EMAIL_TAKEN
from .models import InstitutionProfile, ManagementProfile, StudentProfile, User

PROFILE_MODELS = {
    "student": StudentProfile,
    "institution": InstitutionProfile,
    "management": ManagementProfile,
}


class DjangoAccounts:
    def find_by_email(self, email):
        return User.objects.filter(email=email).first()

    def email_taken(self, email):
        return User.objects.filter(email=email).exists()

    def burn_password_check(self, password):
        make_password(password)

    def record_sign_in(self, user):
        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

    def create(self, portal, role, profile_kind, email, password, profile_fields):
        try:
            with transaction.atomic():
                user = User.objects.create_user(email, password, portal=portal, role=role)
                PROFILE_MODELS[profile_kind].objects.create(user=user, **profile_fields)
        except IntegrityError as error:  # two sign-ups racing for one email
            raise Invalid({"email": [EMAIL_TAKEN]}) from error
        return user

    def save_college(self, profile, college):
        profile.college = college
        profile.save(update_fields=["college", "updated_at"])

    def set_active(self, user, active):
        user.is_active = active
        user.save(update_fields=["is_active", "updated_at"])

    def set_password(self, user, password):
        user.set_password(password)  # stored hashed, never as typed
        user.save(update_fields=["password", "updated_at"])

    # ---- what the administrator screens list. Each is scoped so it cannot reach other kinds of account. ----

    def instructors(self):
        return User.objects.filter(portal="management", role="instructor").select_related("management_profile")

    def students(self):
        return User.objects.filter(portal="student", role="student")

    def directory(self):
        users = User.objects.filter(portal__in=["management", "student"]).select_related(
            "management_profile", "student_profile"
        )
        return users.order_by("-created_at")

    def organizations(self):
        users = User.objects.filter(portal="institution").select_related("institution_profile")
        return users.order_by("-created_at")
