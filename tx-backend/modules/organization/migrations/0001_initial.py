"""Takes over tables that already exist. Django's records change; the database does not."""

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('accounts', '0007_revoked_sessions'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(state_operations=[
            migrations.CreateModel(
                name='InstitutionProfile',
                fields=[
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('updated_at', models.DateTimeField(auto_now=True)),
                    ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, primary_key=True, related_name='institution_profile', serialize=False, to='accounts.user')),
                    ('contact_name', models.CharField(max_length=150)),
                    ('entity_name', models.CharField(max_length=150)),
                    ('category', models.CharField(choices=[('institution', 'Institution'), ('organization', 'Organization'), ('company', 'Company')], default='institution', max_length=20)),
                    ('logo_url', models.TextField(blank=True, default='')),
                ],
                options={
                    'db_table': 'registered_organizations',
                },
            ),
        ]),
    ]
