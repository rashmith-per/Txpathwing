from rest_framework import serializers

from shared.domain.contact import clean_name

from ...domain.rules import registrations_error
from ...models import Event

SHARED = ["id", "title", "organization", "description", "status", "created_at"]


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
