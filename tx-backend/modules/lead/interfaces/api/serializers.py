from rest_framework import serializers

from ...models import Enquiry


class EnquirySerializer(serializers.ModelSerializer):
    mobile_number = serializers.RegexField(r"^[6-9]\d{9}$", error_messages={"invalid": "Enter a 10-digit mobile number."})
    preferred_demo_date = serializers.DateField(required=False, allow_null=True)
    full_name = serializers.CharField(min_length=2, max_length=150)
    college_name = serializers.CharField(min_length=2, max_length=150)

    class Meta:
        model = Enquiry
        exclude = []

    def to_internal_value(self, data):
        if data.get("preferred_demo_date") == "":
            data = {**data, "preferred_demo_date": None}
        return super().to_internal_value(data)

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Please accept to continue.")
        return value
