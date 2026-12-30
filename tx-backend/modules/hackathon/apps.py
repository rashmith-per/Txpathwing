from django.apps import AppConfig


class HackathonConfig(AppConfig):
    name = "modules.hackathon"
    label = "hackathon"

    def ready(self):
        from modules.learner.events import StudentDetailsChanged
        from shared.application.event_bus import bus

        from .subscribers import update_copies

        bus.subscribe(StudentDetailsChanged, update_copies)
