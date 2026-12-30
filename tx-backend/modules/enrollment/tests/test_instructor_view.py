from rest_framework.test import APITestCase

from modules.course.models import Course
from modules.learner.models import StudentProfile
from modules.staff.models import ManagementProfile
from security.models import User

from ..models import Enrollment


class InstructorEnrollmentTests(APITestCase):
    def account(self, email, portal, role, model, **details):
        user = User.objects.create_user(email, "Str0ng!Passw0rd", portal=portal, role=role)
        model.objects.create(user=user, **details)
        return user

    def test_an_instructor_sees_only_students_of_their_own_courses(self):
        ravi = self.account("ravi@example.com", "management", "instructor", ManagementProfile, full_name="Ravi")
        other = self.account("uma@example.com", "management", "instructor", ManagementProfile, full_name="Uma")
        sita = self.account("sita@example.com", "student", "student", StudentProfile,
                            full_name="Sita", phone="9000000000", college="Kits")
        course = Course.objects.create(title="Django", instructor="Ravi", assigned_instructor=ravi)

        self.client.force_authenticate(sita)
        self.assertEqual(self.client.post("/api/v1/student/enrollments/", {"course_id": course.id}, format="json").status_code, 201)
        row = Enrollment.objects.get()
        self.assertEqual((row.user_id, row.student_name, row.student_email, row.instructor_name),
                         (sita.id, "Sita", "sita@example.com", "Ravi"))
        self.assertEqual(self.client.get("/api/v1/instructor/enrollments/").status_code, 403)

        self.client.force_authenticate(ravi)
        seen = self.client.get("/api/v1/instructor/enrollments/").data
        self.assertEqual([(r["student_name"], r["course_title"], r["college"]) for r in seen], [("Sita", "Django", "Kits")])
        self.client.force_authenticate(other)
        self.assertEqual(self.client.get("/api/v1/instructor/enrollments/").data, [])
