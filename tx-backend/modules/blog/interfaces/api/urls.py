from django.urls import path

from . import views

urlpatterns = [
    path("blogs/", views.PublicPostList.as_view()),
    path("blogs/<uuid:pk>/", views.AdminPostDelete.as_view()),
    path("student/blogs/", views.StudentPosts.as_view()),
    path("student/blogs/<uuid:pk>/", views.StudentPostDelete.as_view()),
]
