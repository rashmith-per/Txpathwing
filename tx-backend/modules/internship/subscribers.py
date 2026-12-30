"""Keeps the student details on applications the same as the student's profile."""

from .models import Application


def update_copies(event):
    Application.objects.filter(user=event.user).update(**event.copies())
