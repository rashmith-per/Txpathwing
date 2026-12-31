from django.urls import include, path

urlpatterns = [
    path("api/v1/", include("modules.accounts.urls")),
    path("api/v1/", include("modules.organizations.urls")),
]
