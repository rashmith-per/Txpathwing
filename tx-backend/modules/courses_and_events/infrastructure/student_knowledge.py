"""What other contexts already know about a student, asked through their public faces."""

from modules.hackathon import public as hackathon
from security import public as security


class StudentKnowledge:
    def account(self, user):
        return security.student_details(user)

    def hackathon_answers(self, user):
        return hackathon.applicant_answers(user)
