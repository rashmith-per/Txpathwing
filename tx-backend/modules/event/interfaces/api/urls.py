from django.urls import path

from . import views

urlpatterns = [
    path("catalog/events/", views.PublicEventList.as_view()),
    path("student/events/", views.StudentEventList.as_view()),
    path("events/audiences/", views.EventAudiences.as_view()),
    path("events/registrations/", views.RegistrationList.as_view()),
    path("student/events/<uuid:pk>/registration/", views.StudentRegistration.as_view()),
    path("events/", views.EventList.as_view()),
    path("events/<uuid:pk>/", views.EventDetail.as_view()),
]
