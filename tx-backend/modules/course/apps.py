from django.apps import AppConfig


class CourseConfig(AppConfig):
    name = "modules.course"
    label = "courses_and_events"  # the tables and migration history predate the folder name

    def ready(self):
        from modules.staff.events import InstructorRenamed
        from shared.application.event_bus import bus

        from .subscribers import update_copies

        bus.subscribe(InstructorRenamed, update_copies)
