"""Tells other contexts that something happened, without the teller knowing who listens.

Handlers run at once, inside the publisher's transaction.
"""


class EventBus:
    def __init__(self):
        self._handlers = {}

    def subscribe(self, event_type, handler):
        handlers = self._handlers.setdefault(event_type, [])
        if handler not in handlers:
            handlers.append(handler)

    def publish(self, event):
        for handler in self._handlers.get(type(event), []):
            handler(event)


bus = EventBus()
