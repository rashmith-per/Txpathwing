from .models import StudentProfile


class DjangoStudents:
    def add(self, user, details):
        StudentProfile.objects.create(user=user, **details)

    def account_details(self, user):
        """What the student's own account says about them."""
        profile = getattr(user, "student_profile", None)
        return {
            "full_name": getattr(profile, "full_name", ""),
            "email": user.email,
            "phone": getattr(profile, "phone", ""),
            "college": getattr(profile, "college", ""),
        }

    def save_college(self, profile, college):
        profile.college = college
        profile.save(update_fields=["college", "updated_at"])

    def colleges(self):
        return list(StudentProfile.objects.exclude(college="").values_list("college", flat=True))

    def contacts(self, user_ids):
        rows = StudentProfile.objects.filter(user_id__in=user_ids).values("user_id", "phone", "college")
        return {row.pop("user_id"): row for row in rows}
