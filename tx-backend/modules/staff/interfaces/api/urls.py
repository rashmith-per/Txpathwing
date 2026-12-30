from django.urls import path

from . import views

urlpatterns = [
    path("instructor/profile/", views.MyProfile.as_view()),
    path("instructor/profile/photo/", views.MyPhoto.as_view()),
    path("auth/management/instructors/", views.InstructorsView.as_view()),
    path("auth/management/instructors/<uuid:user_id>/", views.InstructorDetailView.as_view()),
    path("auth/management/instructors/<uuid:user_id>/password/", views.InstructorPasswordView.as_view()),
]
