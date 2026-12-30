from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase

from modules.learner.models import StudentProfile
from security.models import User

from ..models import JobApplication, Opening

OPENING = {"title": "Django Developer", "department": "Technology", "location": "Hyderabad",
           "employment_type": "Full Time", "experience": "1-3 Years", "description": "Build our APIs.",
           "skills": ["Django", "Django", "MySQL"], "requirements": ["Knows Python"]}


class OpeningTests(APITestCase):
    def test_only_the_admin_posts_and_removes_but_anyone_reads(self):
        self.assertEqual(self.client.post("/api/v1/openings/", OPENING, format="json").status_code, 401)
        self.client.force_authenticate(User.objects.create_superuser("boss@example.com", "Str0ng!Passw0rd"))
        response = self.client.post("/api/v1/openings/", OPENING, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["skills"], ["Django", "MySQL"])
        visitor = self.client_class()
        self.assertEqual([row["title"] for row in visitor.get("/api/v1/openings/").data], ["Django Developer"])
        url = f"/api/v1/openings/{response.data['id']}/"
        self.assertEqual(visitor.delete(url).status_code, 401)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_an_opening_needs_a_known_department_and_a_skill(self):
        self.client.force_authenticate(User.objects.create_superuser("boss@example.com", "Str0ng!Passw0rd"))
        response = self.client.post("/api/v1/openings/", {**OPENING, "department": "Magic", "skills": []}, format="json")
        self.assertEqual({"department", "skills"}, set(response.data) & {"department", "skills"})

    def test_a_student_applies_once_and_the_admin_keeps_the_application(self):
        opening = Opening.objects.create(**{**OPENING, "skills": ["Django"]})
        url = f"/api/v1/student/openings/{opening.id}/apply/"
        self.assertEqual(self.client.post(url).status_code, 401)
        user = User.objects.create_user("sita@example.com", "Str0ng!Passw0rd", portal="student", role="student")
        StudentProfile.objects.create(user=user, full_name="Sita Devi", phone="9876543210")
        self.client.force_authenticate(user)
        refused = self.client.post(url, {"resume": SimpleUploadedFile("cv.pdf", b"<html>not a pdf")}, format="multipart")
        self.assertIn("resume", refused.data)
        sent = [self.client.post(url, {"resume": SimpleUploadedFile("cv.pdf", b"%PDF-1.4 hello")}, format="multipart")
                for _ in range(2)]
        self.assertEqual([response.status_code for response in sent], [201, 200])
        file_url = f"/api/v1/openings/applications/{JobApplication.objects.get().id}/resume/"
        self.assertEqual(self.client.get(file_url).status_code, 403)
        self.assertEqual(list(self.client.get("/api/v1/student/openings/applied/").data), [opening.id])
        self.assertEqual(self.client.get("/api/v1/openings/applications/").status_code, 403)
        self.client.force_authenticate(User.objects.create_superuser("boss@example.com", "Str0ng!Passw0rd"))
        opening.delete()
        row = self.client.get("/api/v1/openings/applications/").data[0]
        self.assertEqual((row["full_name"], row["job_title"]), ("Sita Devi", "Django Developer"))
        resume = self.client.get(file_url).data
        self.assertEqual(resume["name"], "cv.pdf")
        self.assertTrue(resume["data"].startswith("data:application/pdf;base64,"))
        self.assertEqual(JobApplication.objects.count(), 1)
