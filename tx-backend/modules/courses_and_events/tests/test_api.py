from rest_framework.test import APITestCase

from modules.courses_and_events.models import REGISTRATION_TABLES, Event
from modules.hackathon.models import Registration
from security.models import User

PASSWORD = "Str0ng!Passw0rd"


class CoursesAndEventsTests(APITestCase):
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

    def test_public_events_hide_drafts(self):
        self.sign_in("admin")
        for title, status in (("Open", "Registration open"), ("Secret", "Draft")):
            body = {"title": title, "status": status, "type": "Industrial Training"}
            self.assertEqual(self.client.post("/api/v1/events/", body, format="json").status_code, 201)
        self.client.credentials()
        rows = self.client.get("/api/v1/catalog/events/").data
        self.assertEqual([e["title"] for e in rows], ["Open"])

    def test_college_events_reach_only_that_colleges_students(self):
        self.sign_in("admin")
        for title, audience in (("Open", ""), ("Ours", "Kits  College"), ("Theirs", "Other College")):
            body = {"title": title, "audience": audience}
            self.assertEqual(self.client.post("/api/v1/events/", body, format="json").status_code, 201)
        self.client.credentials()
        self.assertEqual([e["title"] for e in self.client.get("/api/v1/catalog/events/").data], ["Open"])

        student = {"email": "s@example.com", "password": PASSWORD, "full_name": "Stu Dent", "phone": "9876543210"}
        self.assertEqual(self.client.post("/api/v1/auth/register/student/", student, format="json").status_code, 400)
        student["college"] = "kits college"
        self.client.post("/api/v1/auth/register/student/", student, format="json")
        token = self.client.post(
            "/api/v1/auth/login/",
            {"email": "s@example.com", "password": PASSWORD, "portal": "student"},
            format="json",
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(sorted(e["title"] for e in self.client.get("/api/v1/student/events/").data), ["Open", "Ours"])
        change = self.client.patch("/api/v1/auth/me/", {"college": "Other College"}, format="json")
        self.assertEqual(change.status_code, 403)


class EventRegistrationTests(APITestCase):
    ANSWERS = {"full_name": "Stu Dent", "phone": "98765 43210", "college": "Kits College",
               "department": "CSE", "year_of_study": "3rd Year"}

    def sign_in(self, email, portal="student", role="student"):
        if not User.objects.filter(email=email).exists():
            User.objects.create_user(email=email, password=PASSWORD, portal=portal, role=role)
        self.client.credentials()
        token = self.client.post(
            "/api/v1/auth/login/", {"email": email, "password": PASSWORD, "portal": portal}, format="json"
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return User.objects.get(email=email)

    def event(self, **fields):
        return Event.objects.create(**{"title": "Event", "type": "Workshop", "status": "Registration open", **fields})

    def url(self, event):
        return f"/api/v1/student/events/{event.id}/registration/"

    def test_each_type_saves_into_its_own_table_and_reaches_the_admin(self):
        self.sign_in("s@example.com")
        for event_type, table in REGISTRATION_TABLES.items():
            event = self.event(type=event_type, title=event_type)
            self.assertEqual(self.client.post(self.url(event), self.ANSWERS, format="json").status_code, 201)
            row = table.objects.get()
            self.assertEqual((row.email, row.phone, row.event_title), ("s@example.com", "9876543210", event_type))
            self.assertEqual(self.client.post(self.url(event), self.ANSWERS, format="json").status_code, 400)
            event.refresh_from_db()
            self.assertEqual(event.registrations, 1)
        self.assertTrue(all(e["registered"] for e in self.client.get("/api/v1/student/events/").data))
        self.assertEqual(self.client.get("/api/v1/events/registrations/").status_code, 403)

        self.sign_in("admin@example.com", "management", "admin")
        rows = self.client.get("/api/v1/events/registrations/").data
        self.assertEqual(sorted(r["type"] for r in rows), sorted(REGISTRATION_TABLES))

    def test_full_closed_hidden_and_hackathon_events_are_refused(self):
        self.sign_in("s@example.com")
        for event, status in (
            (self.event(capacity=1, registrations=1), 400),
            (self.event(status="Upcoming"), 400),
            (self.event(status="Draft"), 404),
            (self.event(audience="Other College"), 404),
            (self.event(type="Hackathon"), 404),
        ):
            self.assertEqual(self.client.post(self.url(event), self.ANSWERS, format="json").status_code, status)
        incomplete = self.client.post(self.url(self.event()), {"full_name": "Stu"}, format="json")
        self.assertEqual(incomplete.status_code, 400)

    def test_form_is_filled_from_the_account_and_hackathon_answers(self):
        user = self.sign_in("s@example.com")
        Registration.objects.create(user=user, participant_type="individual", student={
            "fullName": "Stu Dent", "mobile": "9876543210", "college": "Kits", "department": "CSE", "year": "2nd Year",
        })
        details = self.client.get(self.url(self.event())).data["details"]
        self.assertEqual(details, {
            "full_name": "Stu Dent", "email": "s@example.com", "phone": "9876543210",
            "college": "Kits", "department": "CSE", "year_of_study": "2nd Year",
        })
