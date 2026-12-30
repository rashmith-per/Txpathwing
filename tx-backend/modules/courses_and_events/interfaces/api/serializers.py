from rest_framework import serializers

from security import public as security
from shared.domain.contact import clean_name

from ...domain.rules import assignment_error, registrations_error
from ...models import COURSE_CATEGORIES, Course, Event

SHARED = ["id", "title", "organization", "description", "status", "created_at"]


class CourseSerializer(serializers.ModelSerializer):
    instructor = serializers.CharField(read_only=True)
    category = serializers.ChoiceField(choices=COURSE_CATEGORIES, required=False, allow_blank=True)
    instructor_id = serializers.PrimaryKeyRelatedField(
        source="assigned_instructor",
        queryset=security.instructors(),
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
            data["instructor"] = security.display_name(user) if user else ""
        return data

    def to_representation(self, course):
        data = super().to_representation(course)
        request = self.context.get("request")
        if request and request.user.role == "student":
            del data["instructor_id"]  # account ids are not for learners
        if not course.assigned_instructor_id:
            data["instructor"] = ""  # typed before assignment existed, or the account was removed
        return data


class PublicCourseSerializer(serializers.ModelSerializer):
    """What anyone may see: no account ids, and an instructor name only while assigned."""

    instructor = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id", "title", "organization", "description", "status",
            "instructor", "category", "level", "duration", "price", "prerequisites",
        ]

    def get_instructor(self, course):
        return course.instructor if course.assigned_instructor_id else ""


class PublicEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            "id", "title", "organization", "description", "status",
            "venue", "type", "mode", "date", "capacity", "registrations",
        ]


class StudentEventSerializer(PublicEventSerializer):
    registered = serializers.SerializerMethodField()

    class Meta(PublicEventSerializer.Meta):
        fields = PublicEventSerializer.Meta.fields + ["registered"]

    def get_registered(self, event):
        return event.id in self.context["registered"]


class EventSerializer(serializers.ModelSerializer):
    capacity = serializers.IntegerField(min_value=1, max_value=1_000_000, required=False)

    class Meta:
        model = Event
        fields = SHARED + ["venue", "type", "mode", "date", "capacity", "registrations", "audience"]

    def validate_audience(self, value):
        return clean_name(value)

    def validate(self, data):
        current = lambda name, fallback: data.get(name, getattr(self.instance, name, fallback))
        error = registrations_error(current("registrations", 0), current("capacity", 100))
        if error:
            raise serializers.ValidationError({"registrations": error})
        return data
