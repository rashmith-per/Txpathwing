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
                name='ManagementProfile',
                fields=[
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('updated_at', models.DateTimeField(auto_now=True)),
                    ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, primary_key=True, related_name='management_profile', serialize=False, to='accounts.user')),
                    ('full_name', models.CharField(max_length=150)),
                    ('phone', models.CharField(blank=True, default='', max_length=15)),
                    ('department', models.CharField(blank=True, default='', max_length=100)),
                    ('designation', models.CharField(blank=True, default='', max_length=100)),
                    ('organization', models.CharField(blank=True, default='', max_length=150)),
                    ('specialization', models.CharField(blank=True, default='', max_length=200)),
                    ('city', models.CharField(blank=True, default='', max_length=100)),
                    ('bio', models.TextField(blank=True, default='')),
                    ('created_by', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='created_management_profiles', to='accounts.user')),
                ],
                options={
                    'db_table': 'management_profiles',
                },
            ),
        ]),
    ]
