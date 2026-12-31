"""Writes the SQL that adds a super admin. MySQL cannot make Django's password hash itself."""

from getpass import getpass

from django.contrib.auth.hashers import make_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.core.validators import validate_email

from modules.accounts.models import SuperAdmin
from modules.accounts.services import generate_public_id


def quote(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "''") + "'"


class Command(BaseCommand):
    help = "Print the INSERT query for a super admin. Run it in MySQL Workbench."

    def add_arguments(self, parser):
        parser.add_argument("email")
        parser.add_argument("--name", default="Super Admin")

    def handle(self, *args, email, name, **options):
        email = email.strip().lower()
        password = getpass("Password for the super admin: ")
        if password != getpass("Type it again: "):
            raise CommandError("The passwords do not match.")
        try:
            validate_email(email)
            validate_password(password)
        except ValidationError as error:
            raise CommandError(" ".join(error.messages))
        values = [make_password(password), generate_public_id(SuperAdmin), email, name]
        self.stdout.write(
            "INSERT INTO super_admins (password, public_id, email, full_name, phone, is_active, "
            "must_change_password, token_version, created_at)\n"
            f"VALUES ({', '.join(map(quote, values))}, '', 1, 0, 0, UTC_TIMESTAMP(6));"
        )
