"""Used by `manage.py test`."""

from .base import *  # noqa: F401,F403

# The limits are counted in memory. Tests sign in far more often than a person, so they count nothing.
CACHES = {"default": {"BACKEND": "django.core.cache.backends.dummy.DummyCache"}}
