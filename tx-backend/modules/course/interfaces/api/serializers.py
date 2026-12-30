from django.db import transaction
from rest_framework import serializers

from modules.catalog import public as catalog
from modules.staff import public as staff
from shared.application.event_bus import bus

from ...domain.rules import assignment_error
from ...events import CourseInstructorChanged
from ...models import COURSE_CATEGORIES, Course

SHARED = ["id", "title", "organization", "description", "status", "created_at"]


class PriceFromCatalog:
    """Adds the price, which the catalog keeps, to a course as it is sent out."""

    def with_price(self, data, course):
        if "prices" not in self.context:
            self.context["prices"] = catalog.labels()  # one query however many courses are listed
        data["price"] = self.context["prices"].get(course.id, "")
        return data


class CourseSerializer(PriceFromCatalog, serializers.ModelSerializer):
    instructor = serializers.CharField(read_only=True)
    price = serializers.CharField(required=False, allow_blank=True, max_length=40, write_only=True)
    category = serializers.ChoiceField(choices=COURSE_CATEGORIES, required=False, allow_blank=True)
    instructor_id = serializers.PrimaryKeyRelatedField(
        source="assigned_instructor",
        queryset=staff.instructors(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Course
        fields = SHARED + ["instructor", "instructor_id", "category", "level", "duration", "price", "prerequisites"]

    def validate(self, data):
        if "assigned_instructor" in data:
            user = data["assigned_instructor"]
            error = assignment_error(user, getattr(self.instance, "assigned_instructor", None))
            if error:
                raise serializers.ValidationError({"instructor_id": error})
            data["instructor"] = staff.display_name(user) if user else ""
        return data

    def create(self, validated_data):
        price = validated_data.pop("price", "")
        with transaction.atomic():
            course = super().create(validated_data)
            catalog.set_price(course.id, price)
        return course

    def update(self, course, validated_data):
        price = validated_data.pop("price", None)
        with transaction.atomic():
            course = super().update(course, validated_data)
            if "assigned_instructor" in validated_data:
                bus.publish(CourseInstructorChanged(course.id, course.instructor))
            if price is not None:
                catalog.set_price(course.id, price)
        return course

    def to_representation(self, course):
        data = self.with_price(super().to_representation(course), course)
        request = self.context.get("request")
        if request and request.user.role == "student":
            del data["instructor_id"]  # account ids are not for learners
        if not course.assigned_instructor_id:
            data["instructor"] = ""  # typed before assignment existed, or the account was removed
        return data


class PublicCourseSerializer(PriceFromCatalog, serializers.ModelSerializer):
    """What anyone may see: no account ids, and an instructor name only while assigned."""

    instructor = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id", "title", "organization", "description", "status",
            "instructor", "category", "level", "duration", "prerequisites",
        ]

    def get_instructor(self, course):
        return course.instructor if course.assigned_instructor_id else ""

    def to_representation(self, course):
        return self.with_price(super().to_representation(course), course)
