"""Joining free courses, buying paid ones, and listing what a student holds."""

from shared.domain.exceptions import NotFound, rejected


def _row(enrollment, course):
    return {
        "course_id": str(course.id) if course else "",
        "title": course.title if course else enrollment.course_title,
        "category": course.category if course else "",
        "instructor": course.instructor if course else "",
        "level": course.level if course else "",
        "duration": course.duration if course else "",
        "amount_paise": enrollment.amount_paise,
        "enrolled_at": enrollment.created_at,
    }


class Enrolment:
    def __init__(self, enrollments, courses, prices, payments, students):
        self.enrollments, self.courses, self.prices, self.payments = enrollments, courses, prices, payments
        self.students = students

    def rows_for(self, user):
        self.payments.settle_unfinished(user)
        mine = self.enrollments.of(user)
        ids = [item.course_id for item in mine if item.course_id]
        courses = {course.id: course for course in self.courses.courses(ids)}
        return [_row(item, courses.get(item.course_id)) for item in mine]

    def rows_for_instructor(self, user):
        """Who is enrolled on the courses this instructor is assigned to now."""
        courses = {course.id: course for course in self.courses.taught_by(user)}
        rows = self.enrollments.on_courses(list(courses))
        contacts = self.students.contacts([row.user_id for row in rows if row.user_id])
        return [
            {
                "id": str(row.id),
                "student_id": str(row.user_id or ""),
                "student_name": row.student_name,
                "student_email": row.student_email,
                "phone": contacts.get(row.user_id, {}).get("phone", ""),
                "college": contacts.get(row.user_id, {}).get("college", ""),
                "course_title": courses[row.course_id].title,
                "instructor_name": row.instructor_name,
                "amount_paise": row.amount_paise,
                "enrolled_at": row.created_at,
            }
            for row in rows
        ]

    def join_free(self, user, course_id):
        course = self.courses.course(course_id)
        if not course:
            raise NotFound("This course is no longer available.")
        if self.prices.price_in_paise(self.prices.label_of(course.id)) != 0:
            raise rejected("This is a paid course. Add it to your cart to buy it.")
        self._enroll(user, course)

    def checkout(self, user, course_ids):
        """Prices the cart from the catalog. A cart that costs nothing is enrolled straight away."""
        ids = list(dict.fromkeys(course_ids))
        self.payments.settle_unfinished(user)
        courses = self.courses.courses(ids)
        if len(courses) != len(ids):
            raise rejected("A course in your cart is no longer available. Remove it and try again.")
        owned = self.enrollments.first_among(user, ids)
        if owned:
            raise rejected(f"You are already enrolled in {owned.course_title}. Remove it from your cart.")
        items = [
            {"course_id": str(c.id), "title": c.title,
             "amount_paise": self.prices.price_in_paise(self.prices.label_of(c.id))}
            for c in courses
        ]
        unpriced = next((item for item in items if item["amount_paise"] is None), None)
        if unpriced:
            raise rejected(f"{unpriced['title']} cannot be bought online yet.")
        total = sum(item["amount_paise"] for item in items)
        if not total:
            for course in courses:
                self._enroll(user, course)
            return {"enrolled": True}
        return self.payments.open_order(user, total, items)

    def confirm(self, user, order_id, payment_id, signature):
        self.payments.confirm(user, order_id, payment_id, signature)

    def grant(self, paid):
        """Gives the student the courses of a paid order."""
        for item in paid.items:
            course = self.courses.course(item["course_id"])
            self._enroll(paid.user, course, item["amount_paise"], paid.payment_id, item["title"])

    def _enroll(self, user, course, amount_paise=0, payment_id=None, title=""):
        details = self.students.known_details(user)
        copies = {
            "student_name": details["full_name"],
            "student_email": details["email"],
            "instructor_name": course.instructor if course else "",
        }
        if course is None:  # deleted between ordering and paying: keep a record of what was bought
            self.enrollments.add_record(user, title, amount_paise, payment_id, copies)
        else:
            self.enrollments.add_once(user, course.id, course.title, amount_paise, payment_id, copies)
