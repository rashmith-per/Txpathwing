"""What other contexts may hear about instructors."""

from dataclasses import dataclass


@dataclass(frozen=True)
class InstructorRenamed:
    user: object
    full_name: str
