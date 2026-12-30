from shared.interfaces.throttles import PerAddress


class LoginLimit(PerAddress):
    scope = "login"


class SignUpLimit(PerAddress):
    scope = "signup"
