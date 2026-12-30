"""Creating and changing accounts."""


class AccountCommands:
    def __init__(self, accounts):
        self.accounts = accounts

    def register(self, portal, role, email, password, add_profile):
        """`add_profile(user)` saves the owning context's details; both are saved or neither."""
        return self.accounts.create(portal, role, email, password, add_profile)

    def set_active(self, user, active):
        self.accounts.set_active(user, active)

    def set_password(self, user, password):
        self.accounts.set_password(user, password)
