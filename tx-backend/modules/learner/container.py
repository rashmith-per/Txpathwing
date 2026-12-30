"""Joins the use cases to their Django implementations."""

from modules.hackathon import public as hackathon

from .application.profiles import Profiles
from .infrastructure.persistence.repositories import DjangoStudents

students = DjangoStudents()
profiles = Profiles(students, hackathon.applicant_answers)
