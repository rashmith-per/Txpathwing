"""Keeps the name on a student's posts the same as their profile."""

from .models import Post


def update_copies(event):
    Post.objects.filter(user=event.user).update(author_name=event.full_name)
