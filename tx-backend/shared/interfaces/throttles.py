from rest_framework.throttling import SimpleRateThrottle


class PerAddress(SimpleRateThrottle):
    """A limit on how often one visitor address may call an endpoint anyone can reach."""

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}
