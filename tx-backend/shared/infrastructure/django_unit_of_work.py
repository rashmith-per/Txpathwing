from django.db import transaction


class DjangoUnitOfWork:
    def __call__(self):
        return transaction.atomic()
