"""Every endpoint under /api/v1/."""

from django.urls import include, path

urlpatterns = [
    path("", include("security.interfaces.api.urls")),
    path("", include("modules.courses_and_events.interfaces.api.urls")),
    path("", include("modules.hackathon.interfaces.api.urls")),
    path("", include("modules.enrollments.interfaces.api.urls")),
    path("", include("modules.internship.interfaces.api.urls")),
    path("", include("modules.lead.interfaces.api.urls")),
]
