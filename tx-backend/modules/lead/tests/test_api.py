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


class ContactEnquiryTests(APITestCase):
    def test_a_contact_form_is_saved_and_listed_for_administrators(self):
        body = {"kind": "company", "full_name": "Asha Rao", "email": "asha@example.com",
                "mobile_number": "+91 98765 43210", "college_name": "Acme", "interested_course": "Hiring",
                "details": {"Industry": "IT / Software"}}
        self.assertEqual(self.client.post("/api/v1/enquiries/contact/", body, format="json").status_code, 201)
        self.client.force_authenticate(User.objects.create_superuser("boss@example.com", "Str0ng!Passw0rd"))
        row = self.client.get("/api/v1/enquiries/all/").data[0]
        self.assertEqual((row["kind"], row["mobile_number"], row["details"]),
                         ("company", "+919876543210", {"Industry": "IT / Software"}))

    def test_a_contact_form_needs_a_way_to_reply(self):
        response = self.client.post("/api/v1/enquiries/contact/", {"kind": "quote"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertTrue({"kind", "full_name", "email", "mobile_number"} <= set(response.data))
