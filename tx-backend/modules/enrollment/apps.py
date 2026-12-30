from django.apps import AppConfig


class EnrollmentConfig(AppConfig):
    name = "modules.enrollment"
    label = "enrollments"  # the tables and migration history predate the folder name

    def ready(self):
        from modules.payment.events import PaymentVerified
        from shared.application.event_bus import bus

        from .container import enrolment

        bus.subscribe(PaymentVerified, enrolment.grant)
