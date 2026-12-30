from django.db import migrations


def fill(apps, schema_editor):
    """Enrollments made before these columns existed get the names they should have had."""
    profiles = apps.get_model("learner", "StudentProfile").objects
    for row in apps.get_model("enrollments", "Enrollment").objects.select_related("user", "course"):
        if row.user:
            profile = profiles.filter(user_id=row.user_id).first()
            row.student_name = profile.full_name if profile else ""
            row.student_email = row.user.email
        if row.course and row.course.assigned_instructor_id:
            row.instructor_name = row.course.instructor
        row.save(update_fields=["student_name", "student_email", "instructor_name"])


class Migration(migrations.Migration):

    dependencies = [
        ("enrollments", "0003_student_and_instructor_names"),
        ("learner", "0001_initial"),
    ]

    operations = [migrations.RunPython(fill, migrations.RunPython.noop)]
