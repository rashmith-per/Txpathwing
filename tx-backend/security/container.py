"""Joins the use cases to their Django implementations."""

from .application.accounts import AccountCommands
from .application.sessions import Sessions
from .infrastructure.jwt_provider import JwtTokens
from .infrastructure.persistence.repositories import DjangoAccounts

accounts = DjangoAccounts()
account_commands = AccountCommands(accounts)
sessions = Sessions(accounts, JwtTokens())
