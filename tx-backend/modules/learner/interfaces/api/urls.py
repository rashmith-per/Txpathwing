from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/student/", views.StudentRegisterView.as_view()),
    path("auth/management/students/<uuid:user_id>/", views.StudentStatusView.as_view()),
]
