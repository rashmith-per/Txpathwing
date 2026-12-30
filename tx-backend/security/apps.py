from django.apps import AppConfig


class SecurityConfig(AppConfig):
    name = "security"
    label = "accounts"  # the tables, migrations and AUTH_USER_MODEL predate the folder name
