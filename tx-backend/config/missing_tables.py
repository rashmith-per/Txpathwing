"""Puts back tables that were dropped by hand.

`migrate` trusts its history, so it never recreates a table it has already made. This compares the
models with the database and creates whatever is absent. It only creates: no table is changed or
removed, and the rows of a dropped table are not recovered.
"""

from django.apps import apps
from django.db import connection


def missing_models():
    existing = set(connection.introspection.table_names())
    missing = [
        model
        for model in apps.get_models(include_auto_created=True)
        if model._meta.managed and not model._meta.proxy and model._meta.db_table not in existing
    ]
    # A many-to-many table is made together with the model that declares it.
    return [model for model in missing if model._meta.auto_created not in missing]


def create_missing_tables():
    """Returns the names of the tables it created."""
    missing = missing_models()
    if missing:
        # One editor for all, so foreign keys are added after every table exists.
        with connection.schema_editor() as editor:
            for model in missing:
                editor.create_model(model)
    return [model._meta.db_table for model in missing]


def history_was_dropped():
    """True when the app's tables are there but `django_migrations` is not."""
    existing = set(connection.introspection.table_names())
    return "django_migrations" not in existing and any(
        model._meta.db_table in existing for model in apps.get_models()
    )
