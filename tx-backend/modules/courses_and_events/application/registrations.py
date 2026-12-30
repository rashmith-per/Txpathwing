"""Signing up for workshops, bootcamps, webinars and industrial training."""

from shared.domain.exceptions import NotFound, rejected

from ..domain.rules import ALREADY_REGISTERED, NOT_AVAILABLE, closed_reason, merge_details


class EventRegistrations:
    def __init__(self, store, knowledge, unit_of_work):
        self.store, self.knowledge, self.unit_of_work = store, knowledge, unit_of_work

    def known_details(self, user):
        return merge_details(self.knowledge.account(user), self.knowledge.hackathon_answers(user))

    def registered_ids(self, user):
        return self.store.registered_ids(user)

    def _event(self, user, pk, lock=False):
        event = self.store.visible_event(user, pk, lock)
        if not event:
            raise NotFound(NOT_AVAILABLE)
        return event

    def form(self, user, pk):
        event = self._event(user, pk)
        registered = self.store.has_registered(event, user)
        return event, registered, "" if registered else closed_reason(event), self.known_details(user)

    def register(self, user, pk, answers):
        with self.unit_of_work():
            # Locked so that two students cannot take the last seat.
            event = self._event(user, pk, lock=True)
            if self.store.has_registered(event, user):
                raise rejected(ALREADY_REGISTERED)
            if closed_reason(event):
                raise rejected(closed_reason(event))
            self.store.add(event, user, answers)

    def everyone(self):
        return sorted(self.store.rows(), key=lambda row: row["registered_at"], reverse=True)
