from shared.interfaces.throttles import PerAddress


class EnquiryLimit(PerAddress):
    scope = "enquiry"
