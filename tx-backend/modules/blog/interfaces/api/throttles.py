from rest_framework.throttling import SimpleRateThrottle


class PostingLimit(SimpleRateThrottle):
    """Counted per account, so a college lab sharing one address is not held back."""

    scope = "blog"

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": request.user.pk}
