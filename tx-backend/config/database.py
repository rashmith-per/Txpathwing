"""Local development: create the database, apply migrations and put back dropped tables."""

import re

from django.apps import apps
from django.conf import settings
from django.core.management import call_command
from django.db import connection


def ensure_database_exists(db):
    import MySQLdb

    name = db["NAME"]
    if not re.fullmatch(r"[A-Za-z0-9_]+", name):
        raise ValueError("The database name may only contain letters, numbers and underscores.")
    server = MySQLdb.connect(
        host=db["HOST"], port=int(db["PORT"]), user=db["USER"], passwd=db["PASSWORD"], charset="utf8mb4"
    )
    try:
        with server.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    finally:
        server.close()


def create_missing_tables():
    """`migrate` trusts its history, so a table dropped by hand is recreated here (empty)."""
    existing = set(connection.introspection.table_names())
    missing = [model for model in apps.get_models() if model._meta.db_table not in existing]
    if missing:
        with connection.schema_editor() as editor:
            for model in missing:
                editor.create_model(model)
    return [model._meta.db_table for model in missing]


def setup_database():
    ensure_database_exists(settings.DATABASES["default"])
    call_command("migrate", interactive=False)
    for table in create_missing_tables():
        print(f"Recreated the missing table '{table}' (empty).")
