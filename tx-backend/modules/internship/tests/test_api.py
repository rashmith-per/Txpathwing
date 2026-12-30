from rest_framework.test import APITestCase

from security.models import User

from ..models import Application

PASSWORD = "Str0ng!Passw0rd"
ANSWERS = {"full_name": "Stu Dent", "phone": "9876543210", "college": "Kits College",
           "department": "CSE", "year_of_study": "3rd Year"}


class InternshipTests(APITestCase):
    def sign_in(self, email, portal, role):
        User.objects.create_user(email=email, password=PASSWORD, portal=portal, role=role)
        self.client.credentials()
        token = self.client.post(
            "/api/v1/auth/login/", {"email": email, "password": PASSWORD, "portal": portal}, format="json"
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_student_applies_once_and_admin_sees_it(self):
        url = "/api/v1/student/internships/6-month/"
        self.assertEqual(self.client.get(url).status_code, 401)
        self.sign_in("s@example.com", "student", "student")
        self.assertEqual(self.client.get(url).data["title"], "6-Month Internship")
        self.assertEqual(self.client.post(url, ANSWERS, format="json").status_code, 201)
        self.assertEqual(self.client.post(url, ANSWERS, format="json").status_code, 400)
        self.assertTrue(self.client.get(url).data["applied"])
        self.assertEqual(self.client.post("/api/v1/student/internships/other/", ANSWERS, format="json").status_code, 404)
        self.assertEqual(Application.objects.get().email, "s@example.com")
        self.assertEqual(self.client.get("/api/v1/internships/applications/").status_code, 403)

        self.sign_in("admin@example.com", "management", "admin")
        rows = self.client.get("/api/v1/internships/applications/").data
        self.assertEqual([(r["program"], r["full_name"]) for r in rows], [("6-Month Internship", "Stu Dent")])
