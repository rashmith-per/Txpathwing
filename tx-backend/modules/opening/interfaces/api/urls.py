from django.urls import path

from . import views

urlpatterns = [
    path("openings/", views.OpeningList.as_view()),
    path("openings/<uuid:pk>/", views.OpeningDelete.as_view()),
    path("openings/applications/", views.ApplicationList.as_view()),
    path("openings/applications/<uuid:pk>/resume/", views.ApplicationResume.as_view()),
    path("student/openings/applied/", views.AppliedOpenings.as_view()),
    path("student/openings/<uuid:pk>/apply/", views.Apply.as_view()),
]
