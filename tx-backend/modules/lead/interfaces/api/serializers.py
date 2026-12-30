from rest_framework import serializers

from shared.interfaces.fields import clean_phone

from ...models import Enquiry


class EnquirySerializer(serializers.ModelSerializer):
    mobile_number = serializers.RegexField(r"^[6-9]\d{9}$", error_messages={"invalid": "Enter a 10-digit mobile number."})
    preferred_demo_date = serializers.DateField(required=False, allow_null=True)
    full_name = serializers.CharField(min_length=2, max_length=150)
    college_name = serializers.CharField(min_length=2, max_length=150)
    # The Get Quote form always asks for these.
    graduation_year = serializers.CharField(max_length=10)
    interested_course = serializers.CharField(max_length=150)
    training_mode = serializers.CharField(max_length=20)

    class Meta:
        model = Enquiry
        exclude = []
        read_only_fields = ["kind", "details"]  # set by the Contact forms' own endpoint

    def to_internal_value(self, data):
        if data.get("preferred_demo_date") == "":
            data = {**data, "preferred_demo_date": None}
        return super().to_internal_value(data)

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Please accept to continue.")
        return value


class ContactEnquirySerializer(serializers.Serializer):
    """The Student, Organization and Company forms on the Contact page."""

    kind = serializers.ChoiceField(choices=["student", "organization", "company"])
    full_name = serializers.CharField(min_length=2, max_length=150)
    email = serializers.EmailField(max_length=254)
    mobile_number = serializers.CharField(max_length=20)
    college_name = serializers.CharField(required=False, allow_blank=True, default="", max_length=150)
    interested_course = serializers.CharField(max_length=150)  # the course, or the purpose of the enquiry
    graduation_year = serializers.CharField(required=False, allow_blank=True, default="", max_length=10)
    details = serializers.DictField(
        child=serializers.CharField(allow_blank=True, max_length=200), required=False, default=dict
    )

    def validate_mobile_number(self, value):
        return clean_phone(value)

    def validate_details(self, value):
        if len(value) > 15 or any(len(label) > 40 for label in value):
            raise serializers.ValidationError("Too many details.")
        return value
