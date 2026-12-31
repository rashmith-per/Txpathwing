#!/usr/bin/env python
"""Django's command-line utility."""
import os
import sys


def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    from django.core.management import execute_from_command_line

    # RUN_MAIN is set in the auto-reloader's child process, so this runs once.
    if sys.argv[1:2] == ["runserver"] and os.environ.get("RUN_MAIN") != "true":
        import django
        from django.conf import settings

        django.setup()
        if settings.DEBUG:
            from config.database import setup_database

            setup_database()

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
