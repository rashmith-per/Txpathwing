"""Joins the use cases to their Django implementations."""

from shared.application.event_bus import bus
from shared.infrastructure.django_unit_of_work import DjangoUnitOfWork

from .application.payments import Payments
from .infrastructure.gateways import razorpay
from .infrastructure.persistence.repositories import DjangoPayments

payments = Payments(DjangoPayments(), razorpay, DjangoUnitOfWork(), bus.publish)
