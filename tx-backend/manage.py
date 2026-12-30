#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import re
import sys


def ensure_database_exists(db):
    """CREATE DATABASE IF NOT EXISTS for the configured MySQL database."""
    import MySQLdb

    name = db["NAME"]
    if not re.fullmatch(r"[A-Za-z0-9_]+", name):
        raise ValueError("DB_NAME may only contain letters, numbers and underscores.")

    connection = MySQLdb.connect(
        host=db["HOST"], port=int(db["PORT"]), user=db["USER"],
        passwd=db["PASSWORD"], charset="utf8mb4",
    )
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{name}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
    finally:
        connection.close()


def rename_old_migration_history():
    """Before there was a `courses_and_events` app it was called `catalog`: keep its applied migrations
    under that name, or `migrate` would try to create the courses and events tables a second time.
    Today's `catalog` (course prices) is a different app, so only a history with nothing under
    `courses_and_events` is renamed."""
    import django
    from django.db import DatabaseError, connection

    django.setup()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) FROM django_migrations WHERE app = 'courses_and_events'")
            if not cursor.fetchone()[0]:
                cursor.execute("UPDATE django_migrations SET app = 'courses_and_events' WHERE app = 'catalog'")
    except DatabaseError:
        pass  # a new database has no history yet


def auto_setup_database():
    """Local development only: create the database, apply migrations and restore dropped tables."""
    import django
    from django.conf import settings
    from django.core.management import call_command

    django.setup()
    if not (settings.DEBUG and settings.AUTO_SETUP_DB):
        return

    ensure_database_exists(settings.DATABASES["default"])
    from config.missing_tables import create_missing_tables, history_was_dropped

    if history_was_dropped():
        # The tables are already there: complete them and record the migrations instead of re-running them.
        create_missing_tables()
        call_command("migrate", interactive=False, fake=True)

    rename_old_migration_history()
    call_command("migrate", interactive=False)
    for table in create_missing_tables():
        print(f"Recreated the missing table '{table}' (empty).")


def main():
    environment = "test" if sys.argv[1:2] == ["test"] else "local"
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", f"config.settings.{environment}")
    from django.core.management import execute_from_command_line

    # RUN_MAIN is set in the auto-reloader's child process, so this runs once.
    if sys.argv[1:2] == ["runserver"] and os.environ.get("RUN_MAIN") != "true":
        auto_setup_database()

    if sys.argv[1:2] == ["migrate"]:
        rename_old_migration_history()

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
