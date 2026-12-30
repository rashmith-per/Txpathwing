"""What other contexts may use from security. Import nothing else from this package."""

from .container import account_commands, accounts
from .interfaces.api.permissions import IsAdmin, IsStudent, allow_roles
from .interfaces.api.profiles import register_profile
from .interfaces.api.serializers import (
    AccountSerializer,
    ActiveStateSerializer,
    NewPasswordSerializer,
    session_payload,
)
from .interfaces.api.views import RegisterView

__all__ = [
    "IsAdmin", "IsStudent", "allow_roles", "register_profile", "session_payload", "RegisterView",
    "AccountSerializer", "ActiveStateSerializer", "NewPasswordSerializer",
    "users", "set_active", "set_password",
]

users = accounts.users
set_active = account_commands.set_active
set_password = account_commands.set_password
