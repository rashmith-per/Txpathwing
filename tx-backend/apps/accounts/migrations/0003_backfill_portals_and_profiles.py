"""Give every existing account a portal and move its name and phone into a profile."""
from django.db import migrations

PROFILE_FOR_ROLE = {
    "student": ("student", "StudentProfile", lambda u: {"full_name": u.full_name, "phone": u.phone}),
    "institution": (
        "institution",
        "InstitutionProfile",
        lambda u: {"contact_name": u.full_name, "entity_name": u.full_name, "category": "institution"},
    ),
    "instructor": ("management", "ManagementProfile", lambda u: {"full_name": u.full_name, "phone": u.phone}),
    "admin": ("management", "ManagementProfile", lambda u: {"full_name": u.full_name, "phone": u.phone}),
}


def backfill(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    database = schema_editor.connection.alias

    def move(user):
        portal, model_name, fields = PROFILE_FOR_ROLE[user.role]
        profile = apps.get_model("accounts", model_name)
        profile.objects.using(database).get_or_create(user_id=user.pk, defaults=fields(user))
        User.objects.using(database).filter(pk=user.pk).update(portal=portal)

    list(map(move, User.objects.using(database).all()))


class Migration(migrations.Migration):
    dependencies = [("accounts", "0002_portal_and_profiles")]

    operations = [migrations.RunPython(backfill, migrations.RunPython.noop)]
