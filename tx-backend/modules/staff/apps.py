from django.apps import AppConfig


class StaffConfig(AppConfig):
    name = "modules.staff"
    label = "staff"

    def ready(self):
        from security import public as security

        from .interfaces.api.serializers import ManagementProfileSerializer

        security.register_profile("management", "management_profile", ManagementProfileSerializer)
