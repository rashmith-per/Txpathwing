"""Takes over tables that already exist. Django's records change; the database does not."""

import django.db.models.deletion
import uuid
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('courses_and_events', '0006_event_registrations'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(state_operations=[
            migrations.CreateModel(
                name='Event',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('title', models.CharField(max_length=200)),
                    ('organization', models.CharField(blank=True, default='', max_length=150)),
                    ('description', models.TextField(blank=True, default='')),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('updated_at', models.DateTimeField(auto_now=True)),
                    ('venue', models.CharField(blank=True, default='', max_length=200)),
                    ('audience', models.CharField(blank=True, default='', max_length=150)),
                    ('type', models.CharField(choices=[('Hackathon', 'Hackathon'), ('Workshop', 'Workshop'), ('Bootcamp', 'Bootcamp'), ('Webinar', 'Webinar'), ('Industrial Training', 'Industrial Training')], default='Hackathon', max_length=20)),
                    ('mode', models.CharField(choices=[('Online', 'Online'), ('Onsite', 'Onsite'), ('Hybrid', 'Hybrid')], default='Online', max_length=10)),
                    ('date', models.CharField(blank=True, default='', max_length=80)),
                    ('capacity', models.PositiveIntegerField(default=100)),
                    ('registrations', models.PositiveIntegerField(default=0)),
                    ('status', models.CharField(choices=[('Upcoming', 'Upcoming'), ('Registration open', 'Registration open'), ('Draft', 'Draft')], default='Upcoming', max_length=20)),
                    ('created_by', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                ],
                options={
                    'db_table': 'events',
                    'ordering': ['-created_at'],
                    'abstract': False,
                },
            ),
            migrations.CreateModel(
                name='BootcampRegistration',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('event_title', models.CharField(max_length=200)),
                    ('full_name', models.CharField(max_length=150)),
                    ('email', models.EmailField(max_length=254)),
                    ('phone', models.CharField(max_length=15)),
                    ('college', models.CharField(max_length=150)),
                    ('department', models.CharField(max_length=100)),
                    ('year_of_study', models.CharField(choices=[('1st Year', '1st Year'), ('2nd Year', '2nd Year'), ('3rd Year', '3rd Year'), ('4th Year', '4th Year'), ('Postgraduate (PG)', 'Postgraduate (PG)')], max_length=20)),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                    ('event', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='event.event')),
                ],
                options={
                    'db_table': 'bootcamp',
                    'ordering': ['-created_at'],
                    'abstract': False,
                    'constraints': [models.UniqueConstraint(fields=('event', 'user'), name='bootcampregistration_once_per_student')],
                },
            ),
            migrations.CreateModel(
                name='IndustrialTrainingRegistration',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('event_title', models.CharField(max_length=200)),
                    ('full_name', models.CharField(max_length=150)),
                    ('email', models.EmailField(max_length=254)),
                    ('phone', models.CharField(max_length=15)),
                    ('college', models.CharField(max_length=150)),
                    ('department', models.CharField(max_length=100)),
                    ('year_of_study', models.CharField(choices=[('1st Year', '1st Year'), ('2nd Year', '2nd Year'), ('3rd Year', '3rd Year'), ('4th Year', '4th Year'), ('Postgraduate (PG)', 'Postgraduate (PG)')], max_length=20)),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('event', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='event.event')),
                    ('user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                ],
                options={
                    'db_table': 'industrial_training',
                    'ordering': ['-created_at'],
                    'abstract': False,
                    'constraints': [models.UniqueConstraint(fields=('event', 'user'), name='industrialtrainingregistration_once_per_student')],
                },
            ),
            migrations.CreateModel(
                name='WebinarRegistration',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('event_title', models.CharField(max_length=200)),
                    ('full_name', models.CharField(max_length=150)),
                    ('email', models.EmailField(max_length=254)),
                    ('phone', models.CharField(max_length=15)),
                    ('college', models.CharField(max_length=150)),
                    ('department', models.CharField(max_length=100)),
                    ('year_of_study', models.CharField(choices=[('1st Year', '1st Year'), ('2nd Year', '2nd Year'), ('3rd Year', '3rd Year'), ('4th Year', '4th Year'), ('Postgraduate (PG)', 'Postgraduate (PG)')], max_length=20)),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('event', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='event.event')),
                    ('user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                ],
                options={
                    'db_table': 'webinar',
                    'ordering': ['-created_at'],
                    'abstract': False,
                    'constraints': [models.UniqueConstraint(fields=('event', 'user'), name='webinarregistration_once_per_student')],
                },
            ),
            migrations.CreateModel(
                name='WorkshopRegistration',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('event_title', models.CharField(max_length=200)),
                    ('full_name', models.CharField(max_length=150)),
                    ('email', models.EmailField(max_length=254)),
                    ('phone', models.CharField(max_length=15)),
                    ('college', models.CharField(max_length=150)),
                    ('department', models.CharField(max_length=100)),
                    ('year_of_study', models.CharField(choices=[('1st Year', '1st Year'), ('2nd Year', '2nd Year'), ('3rd Year', '3rd Year'), ('4th Year', '4th Year'), ('Postgraduate (PG)', 'Postgraduate (PG)')], max_length=20)),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('event', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='event.event')),
                    ('user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                ],
                options={
                    'db_table': 'workshop',
                    'ordering': ['-created_at'],
                    'abstract': False,
                    'constraints': [models.UniqueConstraint(fields=('event', 'user'), name='workshopregistration_once_per_student')],
                },
            ),
        ]),
    ]
