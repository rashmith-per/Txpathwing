from django.apps import AppConfig


class LearnerConfig(AppConfig):
    name = "modules.learner"
    label = "learner"

    def ready(self):
        from security import public as security

        from .interfaces.api.serializers import StudentProfileSerializer, complete_profile

        security.register_profile("student", "student_profile", StudentProfileSerializer, complete_profile)
