"""`manage.py` renames the history of the old `catalog` app. It must leave today's `catalog` app alone."""

from django.db import connection
from django.db.migrations.recorder import MigrationRecorder
from django.test import TestCase

from manage import rename_old_migration_history


class MigrationHistoryTests(TestCase):
    def apps_recorded(self):
        with connection.cursor() as cursor:
            cursor.execute("SELECT DISTINCT app FROM django_migrations")
            return {row[0] for row in cursor.fetchall()}

    def test_todays_catalog_keeps_its_history(self):
        rename_old_migration_history()
        self.assertTrue({"catalog", "courses_and_events"} <= self.apps_recorded())

    def test_a_database_from_before_the_rename_is_still_carried_over(self):
        history = MigrationRecorder(connection).migration_qs
        history.filter(app="courses_and_events").delete()
        history.filter(app="catalog").update(name="0001_initial")
        rename_old_migration_history()
        self.assertIn("courses_and_events", self.apps_recorded())
        self.assertNotIn("catalog", self.apps_recorded())
