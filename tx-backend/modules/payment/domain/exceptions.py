from shared.domain.exceptions import ServiceUnavailable, UpstreamFailed


class PaymentServiceError(UpstreamFailed):
    default_detail = "Could not reach the payment service. You have not been charged; please try again."


class PaymentNotSetUp(ServiceUnavailable):
    default_detail = "Online payment is not set up yet."
