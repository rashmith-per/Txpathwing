"""Keeps the instructor's name on their courses the same as their profile."""

from .models import Course


def update_copies(event):
    Course.objects.filter(assigned_instructor=event.user).update(instructor=event.full_name)
