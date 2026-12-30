from django.apps import AppConfig


class CourseConfig(AppConfig):
    name = "modules.course"
    label = "courses_and_events"  # the tables and migration history predate the folder name
