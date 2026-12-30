"""Takes over tables that already exist. Django's records change; the database does not."""

import django.db.models.deletion
import uuid
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('enrollments', '0001_initial'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(state_operations=[
            migrations.CreateModel(
                name='Payment',
                fields=[
                    ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                    ('razorpay_order_id', models.CharField(max_length=60, unique=True)),
                    ('razorpay_payment_id', models.CharField(blank=True, default='', max_length=60)),
                    ('amount_paise', models.PositiveIntegerField()),
                    ('items', models.JSONField()),
                    ('status', models.CharField(choices=[('created', 'Created'), ('paid', 'Paid')], default='created', max_length=10)),
                    ('created_at', models.DateTimeField(auto_now_add=True)),
                    ('paid_at', models.DateTimeField(blank=True, null=True)),
                    ('user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='accounts.user')),
                ],
                options={
                    'db_table': 'payments',
                    'ordering': ['-created_at'],
                },
            ),
        ]),
    ]
