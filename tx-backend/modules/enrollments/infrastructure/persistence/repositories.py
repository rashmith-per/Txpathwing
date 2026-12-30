from .models import Enrollment, Payment


class DjangoEnrollments:
    def add_once(self, user, course_id, title, amount_paise, payment):
        Enrollment.objects.get_or_create(
            user=user,
            course_id=course_id,
            defaults={"course_title": title, "amount_paise": amount_paise, "payment": payment},
        )

    def add_record(self, user, title, amount_paise, payment):
        Enrollment.objects.create(user=user, course=None, course_title=title, amount_paise=amount_paise, payment=payment)

    def of(self, user):
        return list(Enrollment.objects.filter(user=user))

    def first_among(self, user, course_ids):
        return Enrollment.objects.filter(user=user, course_id__in=course_ids).first()


class DjangoPayments:
    def create(self, user, order_id, amount_paise, items):
        Payment.objects.create(user=user, razorpay_order_id=order_id, amount_paise=amount_paise, items=items)

    def find(self, user, order_id):
        return Payment.objects.filter(user=user, razorpay_order_id=order_id).first()

    def lock(self, payment_pk):
        """Call inside a unit of work."""
        return Payment.objects.select_for_update().get(pk=payment_pk)

    def mark_paid(self, payment, razorpay_payment_id, paid_at):
        payment.status, payment.paid_at = "paid", paid_at
        payment.razorpay_payment_id = razorpay_payment_id
        payment.save()

    def unfinished(self, user, since, limit):
        return list(Payment.objects.filter(user=user, status="created", created_at__gte=since)[:limit])
