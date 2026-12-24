#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
from pathlib import Path
import re
import sys


def ensure_database_exists():
    """Create the configured MySQL database if it does not already exist."""
    import MySQLdb
    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parent / ".env")

    db_name = os.getenv("DB_NAME", "txpathwing")
    if not re.fullmatch(r"[A-Za-z0-9_]+", db_name):
        raise ValueError(f"Unsafe database name: {db_name!r}")

    conn = MySQLdb.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        passwd=os.getenv("DB_PASSWORD", ""),
        charset="utf8mb4",
    )
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{db_name}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
    finally:
        conn.close()


def auto_setup_database():
    """On `runserver` in local dev, ensure MySQL DB and all tables exist."""
    import django
    from django.conf import settings
    from django.core.management import call_command

    django.setup()
    if not getattr(settings, "AUTO_SETUP_DB", False):
        return

    print("[auto-setup] Ensuring MySQL database exists...")
    ensure_database_exists()

    print("[auto-setup] Applying pending database migrations...")
    call_command("migrate", interactive=False, verbosity=1)


def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Make sure your virtual environment is "
            "activated and dependencies from requirements.txt are installed."
        ) from exc

    # Run once before Django's auto-reloader spawns the child process
    is_runserver = len(sys.argv) >= 2 and sys.argv[1] == "runserver"
    if is_runserver and os.environ.get("RUN_MAIN") != "true":
        auto_setup_database()

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
