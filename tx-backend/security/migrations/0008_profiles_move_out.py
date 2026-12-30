"""Student, staff and organization profiles now belong to their own apps. No table changes."""

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0007_revoked_sessions"),
        ("learner", "0001_initial"),
        ("organization", "0001_initial"),
        ("staff", "0001_initial"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(state_operations=[
            migrations.DeleteModel(name="StudentProfile"),
            migrations.DeleteModel(name="ManagementProfile"),
            migrations.DeleteModel(name="InstitutionProfile"),
        ]),
    ]
