from rest_framework import serializers

from ...models import DEPARTMENTS, EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JobApplication, Opening


def lines(**options):
    return serializers.ListField(child=serializers.CharField(max_length=300), **options)


class OpeningSerializer(serializers.ModelSerializer):
    department = serializers.ChoiceField(choices=DEPARTMENTS)
    employment_type = serializers.ChoiceField(choices=EMPLOYMENT_TYPES)
    experience = serializers.ChoiceField(choices=EXPERIENCE_LEVELS)
    about_role = serializers.CharField(max_length=3000, required=False, allow_blank=True)
    skills = lines(min_length=1, max_length=15)
    responsibilities = lines(required=False, max_length=20)
    requirements = lines(required=False, max_length=20)

    class Meta:
        model = Opening
        fields = [
            "id", "title", "department", "location", "employment_type", "experience", "description",
            "about_role", "skills", "responsibilities", "requirements", "created_at",
        ]

    def validate_skills(self, value):
        return list(dict.fromkeys(value))  # each skill once, in the order given


class JobApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobApplication
        fields = ["id", "job_title", "full_name", "email", "phone", "college", "resume_name", "created_at"]
