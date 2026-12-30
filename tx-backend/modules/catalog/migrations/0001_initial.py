"""Creates the price table and copies every course's price into it, keeping the text exactly as typed."""

import re
from decimal import Decimal

import django.db.models.deletion
from django.db import migrations, models


def amount_of(price):
    text = re.sub(r"[\u20b9,\s]|INR|Rs\.?", "", price or "", flags=re.IGNORECASE).lower()
    if text in ("", "free"):
        return Decimal(0)
    return Decimal(text) if re.fullmatch(r"\d{1,7}(\.\d{1,2})?", text) else None


def copy_in(apps, schema_editor):
    courses = apps.get_model("courses_and_events", "Course").objects.all()
    prices = apps.get_model("catalog", "CoursePrice")
    prices.objects.bulk_create(
        [prices(course_id=course.pk, label=course.price, amount=amount_of(course.price)) for course in courses]
    )


def copy_back(apps, schema_editor):
    courses = apps.get_model("courses_and_events", "Course").objects
    for row in apps.get_model("catalog", "CoursePrice").objects.all():
        courses.filter(pk=row.course_id).update(price=row.label)


class Migration(migrations.Migration):

    dependencies = [("courses_and_events", "0006_event_registrations")]

    operations = [
        migrations.CreateModel(
            name="CoursePrice",
            fields=[
                ("course", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, primary_key=True, related_name="+", serialize=False, to="courses_and_events.course")),
                ("amount", models.DecimalField(blank=True, decimal_places=2, max_digits=9, null=True)),
                ("label", models.CharField(blank=True, default="", max_length=40)),
            ],
            options={"db_table": "course_prices"},
        ),
        migrations.RunPython(copy_in, copy_back),
    ]
