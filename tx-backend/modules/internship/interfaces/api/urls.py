from django.urls import path

from . import views

urlpatterns = [
    path("student/internships/<str:program>/", views.Apply.as_view()),
    path("internships/applications/", views.ApplicationList.as_view()),
]
