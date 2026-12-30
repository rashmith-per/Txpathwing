"""Editing a profile also changes the copies of those details made earlier."""

from rest_framework.test import APITestCase

from modules.blog.models import Post
from modules.course.models import Course
from modules.hackathon.models import Registration
from modules.learner.models import StudentProfile
from modules.opening.models import JobApplication
from modules.staff.models import ManagementProfile
from security.models import User


class DetailsStayCurrentTests(APITestCase):
    def account(self, email, portal, role, model, **details):
        user = User.objects.create_user(email, "Str0ng!Passw0rd", portal=portal, role=role)
        model.objects.create(user=user, **details)
        return user

    def test_old_records_take_the_students_new_details(self):
        user = self.account("sita@example.com", "student", "student", StudentProfile,
                            full_name="Sita", phone="9000000000", college="Kits")
        other = self.account("bala@example.com", "student", "student", StudentProfile, full_name="Bala")
        for owner, name in ((user, "Sita"), (other, "Bala")):
            Post.objects.create(user=owner, author_name=name, title="Hello", category="Career", summary="s", content="c")
        JobApplication.objects.create(user=user, job_title="Developer", full_name="Sita", email=user.email)
        team = Registration.objects.create(user=user, participant_type="team",
                                           lead={"fullName": "Sita", "mobile": "9000000000", "email": "team@example.com"},
                                           members=[{"name": "Sita"}])
        self.client.force_authenticate(user)
        self.client.patch("/api/v1/student/profile/", {"full_name": "Sita Devi", "phone": "9111111111"}, format="json")

        self.assertEqual(sorted(Post.objects.values_list("author_name", flat=True)), ["Bala", "Sita Devi"])
        application = JobApplication.objects.get()
        self.assertEqual((application.full_name, application.phone, application.college), ("Sita Devi", "9111111111", "Kits"))
        team.refresh_from_db()
        self.assertEqual(team.lead, {"fullName": "Sita Devi", "mobile": "9111111111", "email": "team@example.com"})
        self.assertEqual(team.members, [{"name": "Sita"}])

    def test_an_instructors_new_name_shows_on_their_courses(self):
        user = self.account("ravi@example.com", "management", "instructor", ManagementProfile, full_name="Ravi")
        course = Course.objects.create(title="Django", instructor="Ravi", assigned_instructor=user)
        self.client.force_authenticate(user)
        self.client.patch("/api/v1/instructor/profile/", {"full_name": "Ravi Kumar", "designation": "Dean"}, format="json")
        self.assertEqual(ManagementProfile.objects.get(user=user).designation, "")
        course.refresh_from_db()
        self.assertEqual(course.instructor, "Ravi Kumar")
