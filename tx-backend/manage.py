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


def auto_setup_database():
    """Local development only: create the database and apply migrations."""
    import django
    from django.conf import settings
    from django.core.management import call_command

    django.setup()
    if not (settings.DEBUG and settings.AUTO_SETUP_DB):
        return

    ensure_database_exists(settings.DATABASES["default"])
    call_command("migrate", interactive=False)


def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    from django.core.management import execute_from_command_line

    # RUN_MAIN is set in the auto-reloader's child process, so this runs once.
    if sys.argv[1:2] == ["runserver"] and os.environ.get("RUN_MAIN") != "true":
        auto_setup_database()

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
