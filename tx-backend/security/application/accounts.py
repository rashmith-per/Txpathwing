"""Creating and changing accounts."""

from ..domain.rules import ensure_college_missing


class AccountCommands:
    def __init__(self, accounts):
        self.accounts = accounts

    def register(self, portal, role, profile_kind, email, password, profile_fields):
        return self.accounts.create(portal, role, profile_kind, email, password, profile_fields)

    def ensure_college_missing(self, user):
        ensure_college_missing(getattr(user, "student_profile", None))

    def fill_college(self, user, college):
        self.accounts.save_college(user.student_profile, college)

    def set_active(self, user, active):
        self.accounts.set_active(user, active)

    def set_password(self, user, password):
        self.accounts.set_password(user, password)
