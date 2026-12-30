from rest_framework.test import APITestCase

from modules.learner.models import StudentProfile
from security.models import User

from ..models import Post

POST = {"title": "My first project", "category": "Web Dev", "summary": "What I built and learnt.",
        "content": "I built a small site and learnt how requests reach a server. " * 2}


def student(email, name):
    user = User.objects.create_user(email, "Str0ng!Passw0rd", portal="student", role="student")
    StudentProfile.objects.create(user=user, full_name=name)
    return user


class BlogTests(APITestCase):
    def test_a_students_post_is_published_without_their_email(self):
        self.client.force_authenticate(student("sita@example.com", "Sita Devi"))
        self.assertEqual(self.client.post("/api/v1/student/blogs/", POST, format="json").status_code, 201)
        self.client = self.client_class()  # a visitor who is not signed in
        rows = self.client.get("/api/v1/blogs/").data
        self.assertEqual([row["author_name"] for row in rows], ["Sita Devi"])
        self.assertNotIn("sita@example.com", str(rows))

    def test_blogs_and_stories_share_the_table(self):
        self.client.force_authenticate(student("sita@example.com", "Sita Devi"))
        for kind in ("blog", "story"):
            self.client.post("/api/v1/student/blogs/", {**POST, "kind": kind}, format="json")
        self.assertEqual(sorted(Post.objects.values_list("kind", flat=True)), ["blog", "story"])
        response = self.client.post("/api/v1/student/blogs/", {**POST, "kind": "poem"}, format="json")
        self.assertIn("kind", response.data)

    def test_only_students_write_and_short_posts_are_refused(self):
        self.assertEqual(self.client.post("/api/v1/student/blogs/", POST, format="json").status_code, 401)
        self.client.force_authenticate(student("sita@example.com", "Sita Devi"))
        response = self.client.post("/api/v1/student/blogs/", {**POST, "content": "hi"}, format="json")
        self.assertIn("content", response.data)

    def test_who_can_remove_a_post(self):
        owner, other = student("a@example.com", "Asha"), student("b@example.com", "Bala")
        post = Post.objects.create(user=owner, author_name="Asha", **POST)
        self.client.force_authenticate(other)
        self.assertEqual(self.client.delete(f"/api/v1/student/blogs/{post.id}/").status_code, 404)
        self.assertEqual(self.client.delete(f"/api/v1/blogs/{post.id}/").status_code, 403)
        self.client.force_authenticate(User.objects.create_superuser("boss@example.com", "Str0ng!Passw0rd"))
        self.assertEqual(self.client.delete(f"/api/v1/blogs/{post.id}/").status_code, 204)

    def test_a_deactivated_students_posts_are_hidden(self):
        owner = student("a@example.com", "Asha")
        Post.objects.create(user=owner, author_name="Asha", **POST)
        owner.is_active = False
        owner.save()
        self.assertEqual(self.client.get("/api/v1/blogs/").data, [])
