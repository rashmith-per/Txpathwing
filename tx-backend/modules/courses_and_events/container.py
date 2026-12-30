"""Joins the use cases to their Django implementations."""

from shared.infrastructure.django_unit_of_work import DjangoUnitOfWork

from .application.registrations import EventRegistrations
from .infrastructure.persistence.repositories import DjangoEventRegistrations
from .infrastructure.student_knowledge import StudentKnowledge

event_registrations = EventRegistrations(DjangoEventRegistrations(), StudentKnowledge(), DjangoUnitOfWork())
