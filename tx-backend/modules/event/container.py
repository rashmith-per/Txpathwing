"""Joins the use cases to their Django implementations."""

from modules.learner import public as learners
from shared.infrastructure.django_unit_of_work import DjangoUnitOfWork

from .application.registrations import EventRegistrations
from .infrastructure.persistence.repositories import DjangoEventRegistrations

event_registrations = EventRegistrations(DjangoEventRegistrations(), learners.known_details, DjangoUnitOfWork())
