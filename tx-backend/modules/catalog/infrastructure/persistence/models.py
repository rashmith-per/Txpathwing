from django.db import models


class CoursePrice(models.Model):
    """What a course costs."""

    course = models.OneToOneField(
        "courses_and_events.Course", models.CASCADE, primary_key=True, related_name="+"
    )
    amount = models.DecimalField(max_digits=9, decimal_places=2, null=True, blank=True)  # empty: not sold online
    label = models.CharField(max_length=40, blank=True, default="")  # as the admin typed it, shown to visitors

    class Meta:
        db_table = "course_prices"
