"""Joins the use cases to their Django implementations."""

from modules.learner import public as learners

from .application.applications import Applications
from .infrastructure.persistence.repositories import DjangoApplications

applications = Applications(DjangoApplications(), learners.known_details)
