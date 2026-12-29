from rest_framework import serializers

from apps.accounts.models import User

from .models import COURSE_CATEGORIES, Course, Event

SHARED = ["id", "title", "organization", "description", "status", "created_at"]


class CourseSerializer(serializers.ModelSerializer):
    instructor = serializers.CharField(read_only=True)
    category = serializers.ChoiceField(choices=COURSE_CATEGORIES, required=False, allow_blank=True)
    instructor_id = serializers.PrimaryKeyRelatedField(
        source="assigned_instructor",
        queryset=User.objects.filter(role="instructor"),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Course
        fields = SHARED + ["instructor", "instructor_id", "category", "level", "duration", "price", "prerequisites"]

    def validate(self, data):
        if "assigned_instructor" in data:
            user = data["assigned_instructor"]
            if user and not user.is_active and user != getattr(self.instance, "assigned_instructor", None):
                raise serializers.ValidationError({"instructor_id": "This instructor account is deactivated."})
            profile = getattr(user, "management_profile", None)
            data["instructor"] = (profile.full_name if profile else user.email) if user else ""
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


class EventSerializer(serializers.ModelSerializer):
    capacity = serializers.IntegerField(min_value=1, max_value=1_000_000, required=False)

    class Meta:
        model = Event
        fields = SHARED + ["venue", "type", "mode", "date", "capacity", "registrations", "audience"]

    def validate_audience(self, value):
        return " ".join(value.split())

    def validate(self, data):
        current = lambda name, fallback: data.get(name, getattr(self.instance, name, fallback))
        if current("registrations", 0) > current("capacity", 100):
            raise serializers.ValidationError({"registrations": "Registrations cannot exceed capacity."})
        return data
