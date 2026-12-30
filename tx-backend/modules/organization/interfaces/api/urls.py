from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/institution/", views.InstitutionRegisterView.as_view()),
    path("auth/management/organizations/", views.OrganizationsView.as_view()),
    path("catalog/organizations/", views.OrganizationNames.as_view()),
]
