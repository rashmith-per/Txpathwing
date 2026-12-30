"""Every endpoint under /api/v1/."""

from django.urls import include, path

urlpatterns = [
    path("", include("security.interfaces.api.urls")),
    path("", include("modules.learner.interfaces.api.urls")),
    path("", include("modules.staff.interfaces.api.urls")),
    path("", include("modules.organization.interfaces.api.urls")),
    path("", include("modules.course.interfaces.api.urls")),
    path("", include("modules.event.interfaces.api.urls")),
    path("", include("modules.hackathon.interfaces.api.urls")),
    path("", include("modules.enrollment.interfaces.api.urls")),
    path("", include("modules.internship.interfaces.api.urls")),
    path("", include("modules.lead.interfaces.api.urls")),
    path("", include("modules.blog.interfaces.api.urls")),
    path("", include("modules.opening.interfaces.api.urls")),
]
