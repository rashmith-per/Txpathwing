from django.apps import AppConfig


class InternshipConfig(AppConfig):
    name = "modules.internship"
    label = "internships"  # the table and migrations predate the folder name
