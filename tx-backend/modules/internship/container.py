"""Joins the use cases to their Django implementations."""

from modules.courses_and_events import public as courses_and_events

from .application.applications import Applications
from .infrastructure.persistence.repositories import DjangoApplications

applications = Applications(DjangoApplications(), courses_and_events.known_details)
