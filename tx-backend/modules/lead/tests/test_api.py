from rest_framework.test import APITestCase

from security.models import User

from ..models import Enquiry

PASSWORD = "Str0ng!Passw0rd"
ENQUIRY = {
    "full_name": "Ravi Kumar", "mobile_number": "9876543210", "email": "ravi@example.com",
    "college_name": "Kits College", "graduation_year": "2026", "interested_course": "Data Analytics",
    "training_mode": "Online", "preferred_demo_date": "", "consent": True,
}


class EnquiryTests(APITestCase):
    def test_visitors_send_enquiries_that_only_admins_can_read(self):
        send = lambda **changes: self.client.post("/api/v1/enquiries/", {**ENQUIRY, **changes}, format="json")
        self.assertEqual(send().status_code, 201)
        for bad in ({"mobile_number": "123"}, {"consent": False}, {"email": "no"}):
            self.assertEqual(send(**bad).status_code, 400)
        self.assertEqual(Enquiry.objects.count(), 1)
        self.assertEqual(self.client.get("/api/v1/enquiries/all/").status_code, 401)

        User.objects.create_user(email="a@example.com", password=PASSWORD, portal="management", role="admin")
        token = self.client.post(
            "/api/v1/auth/login/", {"email": "a@example.com", "password": PASSWORD, "portal": "management"}, format="json"
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual([e["full_name"] for e in self.client.get("/api/v1/enquiries/all/").data], ["Ravi Kumar"])
