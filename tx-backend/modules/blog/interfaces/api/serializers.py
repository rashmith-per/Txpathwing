from rest_framework import serializers

from ...models import CATEGORIES, KINDS, Post


class PostSerializer(serializers.ModelSerializer):
    """What anyone may read: the author's name, never their account or email."""

    kind = serializers.ChoiceField(choices=KINDS, default="blog")
    title = serializers.CharField(min_length=5, max_length=150)
    category = serializers.ChoiceField(choices=CATEGORIES)
    summary = serializers.CharField(min_length=10, max_length=300)
    content = serializers.CharField(min_length=50, max_length=20000)

    class Meta:
        model = Post
        fields = ["id", "kind", "title", "category", "summary", "content", "author_name", "created_at"]
        read_only_fields = ["author_name"]
