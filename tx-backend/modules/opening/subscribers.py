"""Keeps the student details on applications the same as the student's profile."""

from .models import JobApplication


def update_copies(event):
    JobApplication.objects.filter(user=event.user).update(**event.copies())
