"""A table dropped by hand comes back, empty, the next time the server starts."""

from django.db import connection
from django.test import TransactionTestCase

from config.missing_tables import create_missing_tables
from modules.blog.models import Post


class MissingTableTests(TransactionTestCase):
    def test_a_dropped_table_is_created_again(self):
        with connection.cursor() as cursor:
            cursor.execute(f"DROP TABLE {connection.ops.quote_name(Post._meta.db_table)}")
        self.assertEqual(create_missing_tables(), [Post._meta.db_table])
        self.assertEqual(Post.objects.count(), 0)
        self.assertEqual(create_missing_tables(), [])
