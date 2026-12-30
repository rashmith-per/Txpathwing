from django.db.models import Q
from rest_framework import generics

from modules.learner import public as learners
from security.public import IsAdmin, IsStudent

from ...models import Post
from .serializers import PostSerializer
from .throttles import PostingLimit

LATEST = 100


class PublicPostList(generics.ListAPIView):
    """The website's blog, newest first. A deactivated student's posts are hidden."""

    authentication_classes = []
    permission_classes = []
    serializer_class = PostSerializer

    def get_queryset(self):
        return Post.objects.filter(Q(user__is_active=True) | Q(user__isnull=True))[:LATEST]


class StudentPosts(generics.ListCreateAPIView):
    """A student's own posts; POST publishes a new one at once."""

    permission_classes = [IsStudent]
    serializer_class = PostSerializer

    def get_throttles(self):
        return [PostingLimit()] if self.request.method == "POST" else []

    def get_queryset(self):
        return Post.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        name = learners.known_details(self.request.user)["full_name"] or "TX-Pathwing student"
        serializer.save(user=self.request.user, author_name=name)


class StudentPostDelete(generics.DestroyAPIView):
    permission_classes = [IsStudent]

    def get_queryset(self):
        return Post.objects.filter(user=self.request.user)


class AdminPostDelete(generics.DestroyAPIView):
    """Administrators can take any post off the website."""

    permission_classes = [IsAdmin]
    queryset = Post.objects.all()
