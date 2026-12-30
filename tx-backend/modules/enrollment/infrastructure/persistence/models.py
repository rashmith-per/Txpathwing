import uuid

from django.conf import settings
from django.db import models


def account_link():
    return models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")


class Enrollment(models.Model):
    """A student's place on a course."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = account_link()
    # Empties if the course is deleted; the title remains as the record.
    course = models.ForeignKey(
        "courses_and_events.Course", null=True, on_delete=models.SET_NULL, related_name="+"
    )
    course_title = models.CharField(max_length=200)
    # Readable copies, kept current when a profile or an assignment changes. `user` is the real link.
    student_name = models.CharField(max_length=150, blank=True, default="")
    student_email = models.EmailField(max_length=254, blank=True, default="")
    instructor_name = models.CharField(max_length=150, blank=True, default="")
    amount_paise = models.PositiveIntegerField(default=0)  # 0 for free courses
    payment = models.ForeignKey("payment.Payment", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "enrollments"
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["user", "course"], name="one_enrollment_per_course")]
