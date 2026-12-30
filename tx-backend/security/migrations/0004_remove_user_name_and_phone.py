from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("accounts", "0003_backfill_portals_and_profiles")]

    operations = [
        migrations.RemoveField(
            model_name='user',
            name='full_name',
        ),
        migrations.RemoveField(
            model_name='user',
            name='phone',
        ),
    ]
