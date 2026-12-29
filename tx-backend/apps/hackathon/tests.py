from rest_framework.test import APITestCase

from apps.accounts.models import User

from .models import Registration

BASE = "/api/v1/hackathon"
PERSON = {"fullName": "Asha Rao", "email": "asha@example.com", "mobile": "9876543210"}


class HackathonTests(APITestCase):
    def sign_in_student(self, email="learner@example.com"):
        if not User.objects.filter(email=email).exists():
            User.objects.create_user(email=email, password="Str0ng!Passw0rd", role="student", portal="student")
        data = self.client.post(
            "/api/v1/auth/login/",
            {"email": email, "password": "Str0ng!Passw0rd", "portal": "student"},
            format="json",
        ).data
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {data['access']}")

    def register(self):
        self.sign_in_student()
        made = self.client.post(f"{BASE}/registrations/", {"participant_type": "individual"}, format="json")
        self.assertEqual(made.status_code, 201)
        return f"{BASE}/registrations/{made.data['id']}/"

    def complete(self, url):
        body = {
            "student": PERSON,
            "technology": {"skills": ["Cloud"]},
            "challenge": {"category": "Industry"},
            "idea": {"title": "Water saver"},
            "declaration": {"rulesAccepted": True, "infoConfirmed": True},
        }
        self.assertEqual(self.client.patch(url, body, format="json").status_code, 200)

    def sign_in_admin(self):
        User.objects.create_user(email="boss@example.com", password="Str0ng!Passw0rd", role="admin", portal="management")
        data = self.client.post(
            "/api/v1/auth/login/",
            {"email": "boss@example.com", "password": "Str0ng!Passw0rd", "portal": "management"},
            format="json",
        ).data
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {data['access']}")

    def test_going_back_updates_the_same_row(self):
        url = self.register()
        self.client.patch(url, {"student": PERSON}, format="json")
        self.client.patch(url, {"student": {**PERSON, "fullName": "Asha R"}}, format="json")
        self.assertEqual(Registration.objects.count(), 1)
        self.assertEqual(Registration.objects.get().student["fullName"], "Asha R")

    def test_submit_needs_answers_and_then_locks_the_row(self):
        url = self.register()
        self.assertEqual(self.client.post(url + "submit/").status_code, 400)
        self.complete(url)
        self.assertEqual(self.client.post(url + "submit/").status_code, 200)
        self.assertEqual(self.client.patch(url, {"student": PERSON}, format="json").status_code, 409)

    def test_public_cannot_verify_or_list(self):
        url = self.register()
        self.client.patch(url, {"verified": True, "attendance": "Present"}, format="json")
        self.assertFalse(Registration.objects.get().verified)
        self.assertEqual(self.client.get(f"{BASE}/teams/").status_code, 403)

    def test_registering_needs_your_own_student_account(self):
        url = self.register()
        self.sign_in_student("other@example.com")
        self.assertEqual(self.client.patch(url, {"student": PERSON}, format="json").status_code, 404)
        self.assertEqual(self.client.post(url + "submit/").status_code, 404)
        self.client.credentials()
        made = self.client.post(f"{BASE}/registrations/", {"participant_type": "team"}, format="json")
        self.assertEqual(made.status_code, 401)

    def test_admin_sees_submitted_teams_only_and_judges_them(self):
        self.register()  # a draft, never submitted
        url = self.register()
        self.complete(url)
        self.client.post(url + "submit/")
        self.sign_in_admin()
        teams = self.client.get(f"{BASE}/teams/").data
        self.assertEqual(len(teams), 1)
        score = {"innovation": 20, "technical": 10, "presentation": 40, "total": 70, "comments": "", "decision": "QUALIFIED"}
        saved = self.client.patch(
            f"{BASE}/teams/{teams[0]['id']}/",
            {"verified": True, "attendance": "Present", "round1": score},
            format="json",
        )
        self.assertEqual(saved.status_code, 200)
        row = Registration.objects.get(submitted_at__isnull=False)
        self.assertEqual((row.verified, row.attendance, row.round1["total"]), (True, "Present", 70))
