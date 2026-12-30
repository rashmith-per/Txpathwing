from django.db import migrations

# Courses saved with the old admin choices move to the website's filter names.
RENAMES = {"Programming": "Software Development", "Cloud Computing": "DevOps", "Design": "UI/UX Design"}


def rename(apps, schema_editor):
    courses = apps.get_model("courses_and_events", "Course").objects
    for old, current in RENAMES.items():
        courses.filter(category=old).update(category=current)


class Migration(migrations.Migration):
    dependencies = [("courses_and_events", "0002_course_assigned_instructor")]
    operations = [migrations.RunPython(rename, migrations.RunPython.noop)]
