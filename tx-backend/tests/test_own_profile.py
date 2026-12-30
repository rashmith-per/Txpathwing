"""Students and instructors read and edit their own profile and picture."""

from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase

from modules.learner.models import StudentProfile
from modules.staff.models import ManagementProfile
from security.models import User

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 20


def photo(data=PNG):
    return {"photo": SimpleUploadedFile("me.png", data)}


class OwnProfileTests(APITestCase):
    def sign_in(self, portal, role, model, **details):
        user = User.objects.create_user(f"{role}@example.com", "Str0ng!Passw0rd", portal=portal, role=role)
        model.objects.create(user=user, **details)
        self.client.force_authenticate(user)
        return user

    def test_a_student_edits_details_but_cannot_change_college(self):
        self.sign_in("student", "student", StudentProfile, full_name="Sita", college="Kits College")
        saved = self.client.patch("/api/v1/student/profile/", {"full_name": "Sita Devi", "phone": "98765 43210"}, format="json")
        self.assertEqual((saved.data["full_name"], saved.data["phone"]), ("Sita Devi", "9876543210"))
        refused = self.client.patch("/api/v1/student/profile/", {"college": "Other College"}, format="json")
        self.assertIn("college", refused.data)
        self.assertEqual(self.client.get("/api/v1/instructor/profile/").status_code, 403)

    def test_a_picture_is_saved_on_the_profile_row_and_can_be_removed(self):
        user = self.sign_in("management", "instructor", ManagementProfile, full_name="Ravi")
        url = "/api/v1/instructor/profile/photo/"
        self.assertIn("photo", self.client.post(url, photo(b"<svg/>"), format="multipart").data)
        saved = self.client.post(url, photo(), format="multipart")
        self.assertTrue(saved.data["photo"].startswith("data:image/png;base64,"))
        self.assertEqual(bytes(ManagementProfile.objects.get(user=user).photo), PNG)
        self.assertEqual(self.client.delete(url).data["photo"], "")
