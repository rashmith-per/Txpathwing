from rest_framework.test import APITestCase

from apps.accounts.models import User

PASSWORD = "Str0ng!Passw0rd"


class CatalogTests(APITestCase):
    def sign_in(self, role):
        user = User.objects.create_user(
            email=f"{role}@example.com", password=PASSWORD, portal="management", role=role
        )
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": user.email, "password": PASSWORD, "portal": "management"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")

    def test_admin_manages_courses_and_events(self):
        self.sign_in("admin")
        for url, patch in [("/api/v1/courses/", "Published"), ("/api/v1/events/", "Draft")]:
            created = self.client.post(url, {"title": "Python Basics"}, format="json")
            self.assertEqual(created.status_code, 201)
            detail = f"{url}{created.data['id']}/"
            self.assertEqual(self.client.patch(detail, {"status": patch}, format="json").data["status"], patch)
            self.assertEqual(len(self.client.get(url).data), 1)
            self.assertEqual(self.client.delete(detail).status_code, 204)
            self.assertEqual(self.client.get(url).data, [])

    def test_registrations_cannot_exceed_capacity(self):
        self.sign_in("admin")
        event = {"title": "Hack", "capacity": 2, "registrations": 3}
        self.assertEqual(self.client.post("/api/v1/events/", event, format="json").status_code, 400)

    def test_only_admins_get_in(self):
        self.assertEqual(self.client.get("/api/v1/courses/").status_code, 401)
        self.sign_in("instructor")
        for url in ["/api/v1/courses/", "/api/v1/events/"]:
            self.assertEqual(self.client.post(url, {"title": "x"}, format="json").status_code, 403)

    def test_instructor_sees_only_assigned_courses(self):
        teacher = User.objects.create_user(
            email="teach@example.com", password=PASSWORD, portal="management", role="instructor"
        )
        self.sign_in("admin")
        mine = self.client.post("/api/v1/courses/", {"title": "Mine", "instructor_id": teacher.id}, format="json")
        self.assertEqual(mine.status_code, 201)
        self.assertEqual(mine.data["instructor"], "teach@example.com")
        other = self.client.post("/api/v1/courses/", {"title": "Unassigned", "instructor": "Typed"}, format="json")
        self.assertEqual((other.data["instructor"], other.data["instructor_id"]), ("", None))

        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": teacher.email, "password": PASSWORD, "portal": "management"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        self.assertEqual([c["title"] for c in self.client.get("/api/v1/courses/").data], ["Mine"])
        self.assertEqual(self.client.get(f"/api/v1/courses/{other.data['id']}/").status_code, 404)
        self.assertEqual(self.client.delete(f"/api/v1/courses/{mine.data['id']}/").status_code, 403)

    def test_students_see_only_upcoming_courses(self):
        self.sign_in("admin")
        for title, state in [("Soon", "Upcoming"), ("Live", "Published")]:
            self.client.post("/api/v1/courses/", {"title": title, "status": state}, format="json")
        User.objects.create_user(email="s@example.com", password=PASSWORD, portal="student", role="student")
        response = self.client.post(
            "/api/v1/auth/login/", {"email": "s@example.com", "password": PASSWORD, "portal": "student"}, format="json"
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        rows = self.client.get("/api/v1/courses/").data
        self.assertEqual([c["title"] for c in rows], ["Soon"])
        self.assertNotIn("instructor_id", rows[0])
        self.assertEqual(self.client.post("/api/v1/courses/", {"title": "No"}, format="json").status_code, 403)

    def test_public_catalogue_needs_no_sign_in_and_hides_account_ids(self):
        self.sign_in("admin")
        self.assertEqual(
            self.client.post("/api/v1/courses/", {"title": "Bad", "category": "Cooking"}, format="json").status_code, 400
        )
        made = self.client.post("/api/v1/courses/", {"title": "Open", "category": "Testing"}, format="json").data
        self.client.credentials()
        rows = self.client.get("/api/v1/catalog/courses/").data
        self.assertEqual([(c["title"], c["category"]) for c in rows], [("Open", "Testing")])
        self.assertNotIn("instructor_id", rows[0])
        self.assertEqual(self.client.get(f"/api/v1/catalog/courses/{made['id']}/").status_code, 200)
        self.assertEqual(self.client.post("/api/v1/catalog/courses/", {"title": "x"}, format="json").status_code, 405)
