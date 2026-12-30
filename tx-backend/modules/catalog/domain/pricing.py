import re
from decimal import Decimal


def price_in_paise(price):
    """The amount an admin typed as a course's price. 0 means free; None means it cannot be charged."""
    text = re.sub(r"[\u20b9,\s]|INR|Rs\.?", "", price or "", flags=re.IGNORECASE).lower()
    if text in ("", "free"):
        return 0
    if re.fullmatch(r"\d{1,7}(\.\d{1,2})?", text):
        return int(Decimal(text) * 100)
    return None


def amount_of(price):
    """The price in rupees as a number, or None when what was typed cannot be charged."""
    paise = price_in_paise(price)
    return None if paise is None else Decimal(paise) / 100
