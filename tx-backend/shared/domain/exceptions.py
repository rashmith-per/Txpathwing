"""Business rules refuse a request with these. `shared.interfaces.errors` turns them into HTTP responses."""


class DomainError(Exception):
    default_detail = "The request could not be completed."

    def __init__(self, detail=None):
        self.detail = self.default_detail if detail is None else detail
        super().__init__(self.detail)


class Invalid(DomainError):
    """`detail` is the response body, e.g. {"detail": "..."} or {"email": ["..."]}."""


class NotFound(DomainError):
    pass


class Forbidden(DomainError):
    pass


class NotSignedIn(DomainError):
    pass


class BadCredentials(DomainError):
    pass


class ServiceUnavailable(DomainError):
    pass


class UpstreamFailed(DomainError):
    pass


def rejected(message):
    return Invalid({"detail": message})
