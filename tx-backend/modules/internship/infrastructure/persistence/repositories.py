from django.db import IntegrityError, transaction

from shared.domain.exceptions import rejected

from ...application.applications import ALREADY_APPLIED
from .models import Application


class DjangoApplications:
    def has_applied(self, user, program):
        return Application.objects.filter(user=user, program=program).exists()

    def add(self, user, program, answers):
        try:
            with transaction.atomic():
                Application.objects.create(user=user, program=program, email=user.email, **answers)
        except IntegrityError as error:  # the same form sent twice at once
            raise rejected(ALREADY_APPLIED) from error

    def all(self):
        return list(Application.objects.all())
