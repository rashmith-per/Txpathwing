from django.urls import path

from . import views

urlpatterns = [
    path("hackathon/registrations/", views.RegistrationCreate.as_view()),
    path("hackathon/registrations/<uuid:pk>/", views.RegistrationUpdate.as_view()),
    path("hackathon/registrations/<uuid:pk>/submit/", views.RegistrationSubmit.as_view()),
    path("hackathon/teams/", views.TeamList.as_view()),
    path("hackathon/teams/<uuid:pk>/", views.TeamDetail.as_view()),
]
