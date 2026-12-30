"""What WSGI and ASGI servers load. Debug pages stay off whatever the environment says."""

from .base import *  # noqa: F401,F403

DEBUG = False
