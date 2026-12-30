from django.contrib.auth.hashers import make_password
from django.db import IntegrityError, transaction
from django.utils import timezone

from shared.domain.exceptions import Invalid

from ...domain.rules import EMAIL_TAKEN
from .models import User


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

    def create(self, portal, role, email, password, add_profile):
        try:
            with transaction.atomic():
                user = User.objects.create_user(email, password, portal=portal, role=role)
                add_profile(user)
        except IntegrityError as error:  # two sign-ups racing for one email
            raise Invalid({"email": [EMAIL_TAKEN]}) from error
        return user

    def set_active(self, user, active):
        user.is_active = active
        user.save(update_fields=["is_active", "updated_at"])

    def set_password(self, user, password):
        user.set_password(password)  # stored hashed, never as typed
        user.save(update_fields=["password", "updated_at"])

    def users(self, **filters):
        return User.objects.filter(**filters)
