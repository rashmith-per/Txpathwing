import uuid

from django.conf import settings
from django.db import models

from shared.domain.choices import choices

CATEGORIES = ("AI & ML", "Web Dev", "Data Science", "Cloud", "Career", "Interview")
KINDS = ("blog", "story")


class Post(models.Model):
    """A blog or a story written by a student, shown to everyone on the website."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    author_name = models.CharField(max_length=150)  # kept with the post; the email is never published
    kind = models.CharField(max_length=10, choices=choices(*KINDS), default="blog")
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=choices(*CATEGORIES))
    summary = models.CharField(max_length=300)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "blog_and_stories"
        ordering = ["-created_at"]
