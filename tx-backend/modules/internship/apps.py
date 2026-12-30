from django.apps import AppConfig


class InternshipConfig(AppConfig):
    name = "modules.internship"
    label = "internships"  # the table and migrations predate the folder name

    def ready(self):
        from modules.learner.events import StudentDetailsChanged
        from shared.application.event_bus import bus

        from .subscribers import update_copies

        bus.subscribe(StudentDetailsChanged, update_copies)
