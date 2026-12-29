from django.urls import include, path

urlpatterns = [
    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.courses_and_events.urls")),
    path("api/v1/", include("apps.hackathon.urls")),
]
