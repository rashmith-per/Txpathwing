from django.apps import AppConfig


class OrganizationConfig(AppConfig):
    name = "modules.organization"
    label = "organization"

    def ready(self):
        from security import public as security

        from .interfaces.api.serializers import InstitutionProfileSerializer

        security.register_profile("institution", "institution_profile", InstitutionProfileSerializer)
