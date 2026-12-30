"""How names and phone numbers are written, wherever they are typed."""

import re

PHONE_PATTERN = re.compile(r"\+?\d{10,13}")
PHONE_MESSAGE = "Enter a phone number with 10 to 13 digits."


def strip_phone(value):
    return re.sub(r"[\s\-()]", "", value)


def is_phone(cleaned):
    return not cleaned or bool(PHONE_PATTERN.fullmatch(cleaned))


def clean_name(value):
    """One spacing for organization names, so students and events can be matched."""
    return " ".join(value.split())
