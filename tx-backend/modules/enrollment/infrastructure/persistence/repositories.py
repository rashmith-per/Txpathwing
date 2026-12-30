from .models import Enrollment


class DjangoEnrollments:
    def add_once(self, user, course_id, title, amount_paise, payment_id, copies):
        Enrollment.objects.get_or_create(
            user=user,
            course_id=course_id,
            defaults={"course_title": title, "amount_paise": amount_paise, "payment_id": payment_id, **copies},
        )

    def add_record(self, user, title, amount_paise, payment_id, copies):
        Enrollment.objects.create(
            user=user, course=None, course_title=title, amount_paise=amount_paise, payment_id=payment_id, **copies
        )

    def on_courses(self, course_ids):
        return list(Enrollment.objects.filter(course_id__in=course_ids))

    def of(self, user):
        return list(Enrollment.objects.filter(user=user))

    def first_among(self, user, course_ids):
        return Enrollment.objects.filter(user=user, course_id__in=course_ids).first()
