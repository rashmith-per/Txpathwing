"""A student's own details."""

from ..domain.rules import ensure_college_missing, merge_details


class Profiles:
    def __init__(self, store, hackathon_answers):
        self.store, self.hackathon_answers = store, hackathon_answers

    def ensure_college_missing(self, user):
        ensure_college_missing(getattr(user, "student_profile", None))

    def fill_college(self, user, college):
        self.store.save_college(user.student_profile, college)

    def known_details(self, user):
        return merge_details(self.store.account_details(user), self.hackathon_answers(user))
