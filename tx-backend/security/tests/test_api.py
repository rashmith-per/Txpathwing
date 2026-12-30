"""Endpoint tests. Run with: python manage.py test security"""
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from modules.learner.models import StudentProfile
from modules.staff.models import ManagementProfile

from ..models import User
from ..interfaces.api.permissions import IsInstitution, IsInstructor, IsManagement, IsStudent

PASSWORD = "Str0ng!Passw0rd"
AUTH = "/api/v1/auth/"
STUDENT = {"college": "Test College", "email": "Learner@Example.com", "password": PASSWORD, "full_name": "Test Learner", "phone": "+91 98765 43210"}
CAMPUS = {
    "email": "campus@example.com", "password": PASSWORD, "contact_name": "Asha Rao",
    "entity_name": "ABC College", "category": "organization",
}


class AuthApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        User.objects.create_superuser("boss@example.com", PASSWORD)

    def post(self, path, data=None):
        return self.client.post(AUTH + path, data or {}, format="json")

    def login(self, email, portal, password=PASSWORD, **extra):
        return self.post("login/", {"email": email, "password": password, "portal": portal, **extra})

    def use_token(self, response):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")

    def test_health_is_public(self):
        self.assertEqual(self.client.get("/api/v1/health/").data, {"status": "ok"})

    def test_student_register_login_me(self):
        created = self.post("register/student/", STUDENT)
        self.assertEqual(created.status_code, 201, created.data)
        self.assertNotIn("password", str(created.data))
        self.assertEqual(StudentProfile.objects.get().phone, "+919876543210")

        response = self.login("learner@example.com", "student")
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["target_dashboard"], "/dashboard")
        cookie = response.cookies[f"tx_refresh_token_{response.data['user']['id']}"]
        self.assertTrue(cookie["httponly"])
        self.assertEqual(cookie["samesite"], "Lax")
        self.assertTrue(cookie["max-age"])

        self.use_token(response)
        me = self.client.get(AUTH + "me/")
        self.assertEqual(me.data["profile"]["full_name"], "Test Learner")

    def test_institution_register(self):
        self.assertEqual(self.post("register/institution/", CAMPUS).status_code, 201)
        response = self.login(CAMPUS["email"], "institution")
        self.assertEqual(response.data["target_dashboard"], "/institution-dashboard")
        self.assertEqual(response.data["profile"]["category"], "organization")

    def test_registration_rejects_bad_input_and_leaves_no_rows(self):
        self.post("register/student/", STUDENT)
        bad = [
            STUDENT,  # duplicate email
            {**STUDENT, "email": "weak@example.com", "password": "12345678"},
            {**STUDENT, "email": "phone@example.com", "phone": "123"},
        ]
        self.assertEqual([self.post("register/student/", data).status_code for data in bad], [400, 400, 400])
        self.assertEqual(User.objects.filter(role="student").count(), 1)
        sneaky = self.post("register/student/", {**STUDENT, "email": "x@example.com", "role": "admin"})
        self.assertEqual(sneaky.data["user"]["role"], "student")

    def test_no_public_signup_for_management(self):
        for path in ("register/", "register/management/", "register/admin/", "register/instructor/"):
            self.assertEqual(self.post(path, STUDENT).status_code, 404, path)

    def test_login_failures(self):
        self.assertEqual(self.login("boss@example.com", "management", "wrong-password").status_code, 401)
        self.assertEqual(self.login("nobody@example.com", "management").status_code, 401)
        self.assertEqual(self.login("boss@example.com", "student").status_code, 403)
        User.objects.filter(email="boss@example.com").update(is_active=False)
        self.assertEqual(self.login("boss@example.com", "management").status_code, 403)

    def test_refresh_and_logout(self):
        signed_in = self.login("boss@example.com", "management", remember=False)
        account = signed_in.data["user"]["id"]
        name = f"tx_refresh_token_{account}"
        self.assertEqual(self.client.cookies[name]["max-age"], "")
        refreshed = self.post("refresh/", {"account": account})
        self.assertEqual(list(refreshed.data), ["access"])

        token = self.client.cookies[name].value
        self.assertEqual(self.post("logout/", {"account": account}).status_code, 200)
        self.assertEqual(self.client.cookies[name].value, "")
        self.assertEqual(self.post("refresh/", {"account": account}).status_code, 401)
        self.assertEqual(self.post("refresh/", {"refresh": token}).status_code, 401)  # a copy is cancelled too
        self.assertEqual(self.post("refresh/", {"refresh": "junk"}).status_code, 401)

    def test_a_second_sign_in_does_not_replace_the_first(self):
        admin = self.login("boss@example.com", "management").data["user"]["id"]
        self.post("register/institution/", CAMPUS)
        other = self.login(CAMPUS["email"], "institution").data["user"]["id"]
        self.assertNotEqual(admin, other)
        for account in (admin, other):
            access = self.post("refresh/", {"account": account}).data["access"]
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
            self.assertEqual(self.client.get(AUTH + "me/").data["user"]["id"], account)
            self.client.credentials()

    def test_token_types_are_not_interchangeable(self):
        response = self.login("boss@example.com", "management")
        refresh = self.client.cookies[f"tx_refresh_token_{response.data['user']['id']}"].value
        self.assertEqual(self.post("refresh/", {"refresh": response.data["access"]}).status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh}")
        self.assertEqual(self.client.get(AUTH + "me/").status_code, 401)

    def test_me_needs_a_token(self):
        self.assertEqual(self.client.get(AUTH + "me/").status_code, 401)

    def test_admin_creates_and_lists_instructors(self):
        url = AUTH + "management/instructors/"
        new = {"email": "teach@example.com", "password": PASSWORD, "full_name": "Meera K", "department": "CSE"}
        self.assertEqual(self.client.get(url).status_code, 401)

        self.use_token(self.login("boss@example.com", "management"))
        created = self.client.post(url, new, format="json")
        self.assertEqual(created.status_code, 201, created.data)
        self.assertEqual(created.data["target_dashboard"], "/instructor-dashboard")
        boss = User.objects.get(email="boss@example.com")
        self.assertEqual(ManagementProfile.objects.get(full_name="Meera K").created_by, boss)
        listed = self.client.get(url)
        self.assertEqual([row["user"]["email"] for row in listed.data], ["teach@example.com"])
        self.assertNotIn("password", str(listed.data))

        self.client.credentials()
        self.use_token(self.login("teach@example.com", "management"))
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.client.post(url, new, format="json").status_code, 403)

    def test_students_cannot_reach_admin_endpoints(self):
        self.post("register/student/", STUDENT)
        self.use_token(self.login("learner@example.com", "student"))
        self.assertEqual(self.client.get(AUTH + "management/instructors/").status_code, 403)

    def test_role_permission_classes(self):
        def allowed(permission, role, portal):
            request = type("Request", (), {"user": User(role=role, portal=portal)})
            return permission().has_permission(request, None)

        self.assertTrue(allowed(IsStudent, "student", "student"))
        self.assertTrue(allowed(IsInstitution, "institution", "institution"))
        self.assertTrue(allowed(IsInstructor, "instructor", "management"))
        self.assertTrue(allowed(IsManagement, "admin", "management"))
        self.assertFalse(allowed(IsInstructor, "student", "student"))
        self.assertFalse(allowed(IsManagement, "institution", "institution"))

    def test_admin_suspends_and_deletes_instructors_only(self):
        url = AUTH + "management/instructors/"
        new = {"email": "teach@example.com", "password": PASSWORD, "full_name": "Meera K", "city": "Hyderabad"}
        self.use_token(self.login("boss@example.com", "management"))
        created = self.client.post(url, new, format="json")
        self.assertEqual(created.data["profile"]["city"], "Hyderabad")
        detail = f"{url}{created.data['user']['id']}/"

        suspended = self.client.patch(detail, {"is_active": False}, format="json")
        self.assertFalse(suspended.data["user"]["is_active"])
        self.assertEqual(self.login("teach@example.com", "management").status_code, 403)

        boss = User.objects.get(email="boss@example.com")
        self.assertEqual(self.client.delete(f"{url}{boss.id}/").status_code, 404)
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertFalse(User.objects.filter(email="teach@example.com").exists())
        self.assertEqual(ManagementProfile.objects.count(), 0)

    def test_admin_sees_students_and_can_deactivate_them(self):
        url = AUTH + "management/users/"
        self.assertEqual(self.client.get(url).status_code, 401)
        self.use_token(self.login("boss@example.com", "management"))
        User.objects.create_user(email="kid@example.com", password=PASSWORD, portal="student", role="student")
        rows = self.client.get(url).data
        self.assertEqual({row["user"]["portal"] for row in rows}, {"management", "student"})
        self.assertIn("boss@example.com", [row["user"]["email"] for row in rows])
        self.assertNotIn("password", str(rows))

        students = AUTH + "management/students/"
        boss, kid = (User.objects.get(email=email) for email in ("boss@example.com", "kid@example.com"))
        self.assertEqual(self.client.patch(f"{students}{boss.id}/", {"is_active": False}, format="json").status_code, 404)
        self.assertEqual(self.client.patch(f"{students}{kid.id}/", {"is_active": False}, format="json").status_code, 200)
        self.assertEqual(self.login("kid@example.com", "student").status_code, 403)
        self.client.patch(f"{students}{kid.id}/", {"is_active": True}, format="json")
        self.assertEqual(self.login("kid@example.com", "student").status_code, 200)

    def test_only_organizations_register_and_admin_sees_them(self):
        refused = self.post("register/institution/", {**CAMPUS, "category": "company"})
        self.assertEqual(refused.status_code, 400)

        logo = "data:image/png;base64," + "A" * 3_300_000  # about the largest logo the form allows
        big = self.post("register/institution/", {**CAMPUS, "logo_url": logo})
        self.assertEqual(big.status_code, 201, getattr(big, "data", None))

        self.use_token(self.login("boss@example.com", "management"))
        rows = self.client.get(AUTH + "management/organizations/").data
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["user"]["email"], CAMPUS["email"].lower())
        profile = rows[0]["profile"]
        self.assertEqual(
            [profile[key] for key in ("entity_name", "contact_name", "category", "logo_url")],
            [CAMPUS["entity_name"], CAMPUS["contact_name"], "organization", logo],
        )

    def test_admin_changes_an_instructor_password(self):
        User.objects.create_user(
            email="teach@example.com", password="Old!Passw0rd", portal="management", role="instructor"
        )
        teacher = User.objects.get(email="teach@example.com")
        old_session = self.login("teach@example.com", "management", "Old!Passw0rd")
        admin = self.login("boss@example.com", "management")
        url = f"{AUTH}management/instructors/{teacher.id}/password/"

        self.use_token(old_session)
        self.assertEqual(self.client.post(url, {"password": "New!Passw0rd"}, format="json").status_code, 403)
        self.use_token(admin)
        self.assertEqual(self.client.post(url, {"password": "123"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {"password": "New!Passw0rd"}, format="json").status_code, 200)

        teacher.refresh_from_db()
        self.assertTrue(teacher.check_password("New!Passw0rd"))
        self.assertNotIn("New!Passw0rd", teacher.password)
        self.use_token(old_session)
        self.assertEqual(self.client.get(AUTH + "me/").status_code, 401)
        self.client.credentials()
        self.assertEqual(self.login("teach@example.com", "management", "Old!Passw0rd").status_code, 401)
        self.assertEqual(self.login("teach@example.com", "management", "New!Passw0rd").status_code, 200)

    def test_signing_out_cancels_that_login_only(self):
        first = self.login("boss@example.com", "management")
        account = str(User.objects.get(email="boss@example.com").id)
        copied = self.client.cookies[f"tx_refresh_token_{account}"].value
        second = self.login("boss@example.com", "management")
        other = self.client.cookies[f"tx_refresh_token_{account}"].value

        self.assertEqual(self.post("logout/", {"account": account, "refresh": copied}).status_code, 200)
        self.assertEqual(self.post("refresh/", {"refresh": copied}).status_code, 401)
        self.use_token(first)
        self.assertEqual(self.client.get(AUTH + "me/").status_code, 401)

        self.client.credentials()
        self.assertEqual(self.post("refresh/", {"refresh": other}).status_code, 200)
        self.use_token(second)
        self.assertEqual(self.client.get(AUTH + "me/").status_code, 200)



@override_settings(CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}})
class RateLimitTests(TestCase):
    client_class = APIClient

    def test_the_twenty_first_login_in_a_minute_is_refused(self):
        attempt = {"email": "nobody@example.com", "password": "wrong-password", "portal": "student"}
        statuses = [
            self.client.post(AUTH + "login/", attempt, format="json", HTTP_X_FORWARDED_FOR=f"10.0.0.{n}").status_code
            for n in range(21)
        ]
        self.assertEqual(statuses, [401] * 20 + [429])
