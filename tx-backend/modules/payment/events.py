"""What other contexts may listen for."""

from dataclasses import dataclass


@dataclass(frozen=True)
class PaymentVerified:
    """A student has paid. `items` are the courses as priced when ordered."""

    user: object
    payment_id: object
    items: list
