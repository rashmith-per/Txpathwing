from rest_framework import serializers

MAX_CART = 20


class CourseId(serializers.Serializer):
    course_id = serializers.UUIDField()


class Cart(serializers.Serializer):
    course_ids = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=MAX_CART)


class Confirmation(serializers.Serializer):
    razorpay_order_id = serializers.CharField(max_length=60)
    razorpay_payment_id = serializers.CharField(max_length=60)
    razorpay_signature = serializers.CharField(max_length=200)
