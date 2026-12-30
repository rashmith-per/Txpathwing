"""Signing in, staying signed in and signing out."""

from shared.domain.exceptions import BadCredentials, NotSignedIn

from ..domain.rules import ensure_may_sign_in


class Sessions:
    def __init__(self, accounts, tokens):
        self.accounts, self.tokens = accounts, tokens

    def sign_in(self, email, password, portal):
        """Returns the user, the new session id and its first access token."""
        user = self.accounts.find_by_email(email)
        if not user:
            self.accounts.burn_password_check(password)  # same work as a real check
        if not user or not user.check_password(password):
            raise BadCredentials("Invalid email or password.")
        ensure_may_sign_in(user, portal)
        self.accounts.record_sign_in(user)
        sid = self.tokens.new_session_id()
        return user, sid, self.tokens.access(user, sid)

    def refresh(self, raw_token, account):
        """Returns the user, the token's payload and a fresh access token."""
        if not isinstance(raw_token, str) or not raw_token:
            raise NotSignedIn("Refresh token is required.")
        payload = self.tokens.read_refresh(raw_token)
        user = self.tokens.active_user(payload)
        if account and str(user.id) != account:
            raise NotSignedIn("This session belongs to another account.")
        return user, payload, self.tokens.access(user, payload["sid"])

    def sign_out(self, raw_token):
        if isinstance(raw_token, str) and raw_token:
            self.tokens.revoke(raw_token)
