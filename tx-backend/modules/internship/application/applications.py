"""Applying for an internship program."""

from shared.domain.exceptions import NotFound, rejected
from shared.domain.student_details import FIELDS

from ..domain.programs import PROGRAMS

ALREADY_APPLIED = "You have already applied for this internship."


class Applications:
    def __init__(self, store, known_details):
        self.store, self.known_details = store, known_details

    def title(self, program):
        if program not in PROGRAMS:
            raise NotFound("This internship is not available.")
        return PROGRAMS[program]

    def form(self, user, program):
        title = self.title(program)
        return {
            "title": title,
            "applied": self.store.has_applied(user, program),
            "details": self.known_details(user),
        }

    def apply(self, user, program, answers):
        if self.store.has_applied(user, program):
            raise rejected(ALREADY_APPLIED)
        self.store.add(user, program, answers)

    def everyone(self):
        return [
            {
                "id": str(row.id), "program": PROGRAMS[row.program], "applied_at": row.created_at,
                **{field: getattr(row, field) for field in FIELDS},
            }
            for row in self.store.all()
        ]
