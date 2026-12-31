"""Accounts are made here: an ID and a password are generated and emailed to the owner."""

import secrets

from django.conf import settings
from django.core.mail import send_mail
from django.db import IntegrityError, transaction
from rest_framework.exceptions import APIException, ValidationError

from .models import email_taken

# No look-alike characters (0/O, 1/l/I): the password is read from an email and typed.
LETTERS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
ID_LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
TAKEN = {"email": "An account with this email already exists."}


class MailNotSent(APIException):
    status_code = 502
    default_detail = "The email could not be sent, so the account was not created. Check the SMTP settings."


def generate_password():
    return "".join(secrets.choice(LETTERS) for _ in range(12))


def generate_public_id(model):
    while True:
        public_id = f"{model.id_prefix}-{''.join(secrets.choice(ID_LETTERS) for _ in range(6))}"
        if not model.objects.filter(public_id=public_id).exists():
            return public_id


def email_credentials(account, password):
    body = (
        f"Hello {account.full_name},\n\n"
        f"Your TX Pathwing {account.label.lower()} account for {account.organization.name} is ready.\n\n"
        f"ID:       {account.public_id}\n"
        f"Username: {account.email}\n"
        f"Password: {password}\n\n"
        f"Sign in: {settings.SITE_LOGIN_URL}\n"
        "You will be asked to set your own password the first time.\n\n"
        "Keep this email private."
    )
    try:
        send_mail("Your TX Pathwing login details", body, settings.DEFAULT_FROM_EMAIL, [account.email])
    except Exception as error:  # SMTP and network errors come in many types
        raise MailNotSent() from error


def create_account(model, *, email, full_name, phone="", **fields):
    """All or nothing: if the email cannot be sent, no account is left behind."""
    email = email.strip().lower()
    if email_taken(email):
        raise ValidationError(TAKEN)
    password = generate_password()
    try:
        with transaction.atomic():
            account = model(
                public_id=generate_public_id(model), email=email, full_name=full_name.strip(), phone=phone.strip(),
                **fields,
            )
            account.set_password(password)
            account.save()
            email_credentials(account, password)
    except IntegrityError:
        raise ValidationError(TAKEN)
    return account
