"""What other contexts may hear about students."""

from dataclasses import dataclass


@dataclass(frozen=True)
class StudentDetailsChanged:
    """A student's details were edited. Whoever keeps a copy of them should refresh it."""

    user: object
    full_name: str
    email: str
    phone: str
    college: str

    def copies(self):
        """The details to write over copies. A blank one never wipes what was entered on a form."""
        details = {"full_name": self.full_name, "email": self.email, "phone": self.phone, "college": self.college}
        return {name: value for name, value in details.items() if value}
