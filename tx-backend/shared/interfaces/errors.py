"""Turns a business rule's refusal into the matching HTTP response."""

from rest_framework import exceptions

from shared.domain import exceptions as domain

STATUS_ERRORS = {
    domain.Invalid: exceptions.ValidationError,
    domain.NotFound: exceptions.NotFound,
    domain.Forbidden: exceptions.PermissionDenied,
    domain.NotSignedIn: exceptions.NotAuthenticated,
    domain.BadCredentials: exceptions.AuthenticationFailed,
}
OTHER_STATUSES = {domain.ServiceUnavailable: 503, domain.UpstreamFailed: 502}


def as_api_error(error):
    for kind, api_error in STATUS_ERRORS.items():
        if isinstance(error, kind):
            return api_error(error.detail)
    api_error = exceptions.APIException(error.detail)
    api_error.status_code = next(code for kind, code in OTHER_STATUSES.items() if isinstance(error, kind))
    return api_error


class DomainErrorsMixin:
    """For views that call use cases. Listed before APIView so that DRF still sets the 401 header."""

    def handle_exception(self, exc):
        if isinstance(exc, domain.DomainError):
            exc = as_api_error(exc)
        return super().handle_exception(exc)
