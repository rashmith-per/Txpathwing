"""Joins the use cases to their Django implementations."""

from shared.infrastructure.django_unit_of_work import DjangoUnitOfWork

from .application.enrolment import Enrolment
from .infrastructure.catalog import CourseCatalog
from .infrastructure.gateways import razorpay
from .infrastructure.persistence.repositories import DjangoEnrollments, DjangoPayments

enrolment = Enrolment(DjangoEnrollments(), DjangoPayments(), CourseCatalog(), razorpay, DjangoUnitOfWork())
