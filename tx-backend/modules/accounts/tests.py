"""The whole chain: request > approval > admin > instructor > student, and who is kept out."""

import re
from io import StringIO
from unittest.mock import patch

from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.db import connection
from django.test import override_settings
from rest_framework.test import APITestCase

from modules.accounts.models import Admin, Instructor, Student, SuperAdmin
from modules.accounts.services import create_account
from modules.organizations.models import Organization

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 20


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class AccountFlowTests(APITestCase):
    def setUp(self):
        cache.clear()

    def emailed_password(self):
        return re.search(r"Password: (\S+)", mail.outbox[-1].body).group(1)

    def sign_in(self, email, password, role=None):
        self.client.credentials()
        path = "/api/v1/auth/login/" if role else "/api/v1/auth/superadmin/login/"
        response = self.client.post(path, {"username": email, "password": password, "role": role}, format="json")
        if response.status_code == 200:
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['token']}")
        return response

    def super_admin(self):
        boss = SuperAdmin(public_id="TXS-TEST22", email="boss@example.com", full_name="Boss")
        boss.set_password("Boss-Pass-4821")
        boss.save()
        return "Boss-Pass-4821"

    def change(self, old, new, confirm=None):
        response = self.client.post("/api/v1/auth/password/", {
            "old_password": old, "new_password": new, "confirm_password": confirm or new,
        }, format="json")
        if response.status_code == 200:
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['token']}")
        return response

    def first_sign_in(self, email, role):
        """Signs in with the emailed password and replaces it, as everyone must."""
        password = self.emailed_password()
        response = self.sign_in(email, password, role)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["user"]["must_change_password"])
        self.assertEqual(self.change(password, f"New-{role}-9417").status_code, 200)
        return f"New-{role}-9417"

    def request_to_join(self, email="principal@college.edu", logo=PNG):
        self.client.credentials()
        return self.client.post("/api/v1/organizations/join/", {
            "name": "City College", "email": email, "phone": "9876543210",
            "logo": SimpleUploadedFile("logo.png", logo),
        }, format="multipart")

    def test_the_whole_chain(self):
        boss = self.super_admin()
        self.assertEqual(self.request_to_join().status_code, 201)
        organization = Organization.objects.get(email="principal@college.edu")
        self.sign_in("boss@example.com", boss)
        url = f"/api/v1/superadmin/organizations/{organization.pk}/approve/"
        self.assertEqual(self.client.post(url).status_code, 200)
        self.assertEqual(self.client.post(url).status_code, 400)  # only once
        self.assertEqual(mail.outbox[-1].to, ["principal@college.edu"])
        self.assertIn("TXA-", mail.outbox[-1].body)
        emailed = self.emailed_password()

        self.assertEqual(self.sign_in("principal@college.edu", emailed, "student").status_code, 401)
        self.assertEqual(self.sign_in("principal@college.edu", emailed, "admin").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/admin/instructors/").status_code, 403)  # not before changing it
        self.assertEqual(self.change("wrong-one", "New-admin-9417").status_code, 400)
        self.assertEqual(self.change(emailed, "New-admin-9417", "different-9417").status_code, 400)
        self.assertEqual(self.change(emailed, emailed).status_code, 400)
        changed = self.first_sign_in("principal@college.edu", "admin")
        self.assertFalse(Admin.objects.get().must_change_password)
        self.assertEqual(self.sign_in("principal@college.edu", emailed, "admin").status_code, 401)
        self.assertEqual(self.sign_in("principal@college.edu", changed, "admin").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/superadmin/organizations/").status_code, 403)
        response = self.client.post("/api/v1/admin/instructors/",
                                    {"full_name": "Ira", "email": "ira@college.edu"}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)

        self.first_sign_in("ira@college.edu", "instructor")
        response = self.client.post("/api/v1/instructor/students/",
                                    {"full_name": "Sam", "email": "sam@college.edu"}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["organization"], "City College")
        self.assertEqual(self.client.get("/api/v1/admin/instructors/").status_code, 403)
        self.first_sign_in("sam@college.edu", "student")
        brand = self.client.get("/api/v1/auth/organization/").data
        self.assertEqual(brand["name"], "City College")
        self.assertTrue(brand["logo"].startswith("data:image/png;base64,"))
        self.assertEqual((Instructor.objects.count(), Student.objects.count()), (1, 1))
        self.assertEqual(self.client.get("/api/v1/instructor/students/").status_code, 403)

    def test_another_organizations_accounts_are_out_of_reach(self):
        first, second = (Organization.objects.create(name=n, status="approved") for n in ("One", "Two"))
        theirs = create_account(Instructor, email="i@two.edu", full_name="Ina", organization=second)
        create_account(Admin, email="a@one.edu", full_name="Ana", organization=first)
        self.first_sign_in("a@one.edu", "admin")
        self.assertEqual(self.client.get("/api/v1/admin/instructors/").data, [])
        self.assertEqual(self.client.delete(f"/api/v1/admin/instructors/{theirs.pk}/").status_code, 404)

    def test_deactivating_signs_the_account_out(self):
        organization = Organization.objects.create(name="One", status="approved")
        create_account(Admin, email="a@one.edu", full_name="Ana", organization=organization)
        self.sign_in("a@one.edu", self.emailed_password(), "admin")
        Admin.objects.update(is_active=False)
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, 401)

    def test_no_account_is_kept_if_the_email_fails(self):
        boss = self.super_admin()
        self.request_to_join()
        organization = Organization.objects.get(email="principal@college.edu")
        self.sign_in("boss@example.com", boss)
        with patch("modules.accounts.services.send_mail", side_effect=OSError):
            response = self.client.post(f"/api/v1/superadmin/organizations/{organization.pk}/approve/")
        self.assertEqual(response.status_code, 502)
        organization.refresh_from_db()
        self.assertEqual(organization.status, "pending")
        self.assertFalse(Admin.objects.exists())

    def test_bad_requests_are_refused(self):
        self.assertEqual(self.request_to_join(logo=b"<svg/>").status_code, 400)
        self.assertEqual(self.request_to_join().status_code, 201)
        self.assertEqual(self.request_to_join().status_code, 400)  # same email twice

    def test_the_super_admin_query_makes_a_working_account(self):
        out = StringIO()
        with patch("modules.accounts.management.commands.superadmin_query.getpass", return_value="Boss-Pass-4821"):
            call_command("superadmin_query", "Boss@Example.com", name="O'Brien", stdout=out)
        with connection.cursor() as cursor:
            cursor.execute(out.getvalue().strip().rstrip(";"))
        response = self.sign_in("boss@example.com", "Boss-Pass-4821")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["full_name"], "O'Brien")
        self.assertFalse(response.data["user"]["must_change_password"])
