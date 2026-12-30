"""Joins the use cases to the other contexts' public faces."""

from modules.catalog import public as catalog
from modules.course import public as courses
from modules.learner import public as learners
from modules.payment import public as payments

from .application.enrolment import Enrolment
from .infrastructure.persistence.repositories import DjangoEnrollments

enrolment = Enrolment(DjangoEnrollments(), courses, catalog, payments, learners)
