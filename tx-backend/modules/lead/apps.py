from django.apps import AppConfig


class LeadConfig(AppConfig):
    name = "modules.lead"
    label = "enquiries"  # the table and migrations predate the folder name
