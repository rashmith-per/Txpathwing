from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.HealthView.as_view()),
    path("auth/register/student/", views.StudentRegisterView.as_view()),
    path("auth/register/institution/", views.InstitutionRegisterView.as_view()),
    path("auth/login/", views.LoginView.as_view()),
    path("auth/refresh/", views.RefreshView.as_view()),
    path("auth/logout/", views.LogoutView.as_view()),
    path("auth/me/", views.MeView.as_view()),
    path("auth/management/users/", views.ManagementUsersView.as_view()),
    path("auth/management/students/<uuid:user_id>/", views.StudentStatusView.as_view()),
    path("auth/management/organizations/", views.OrganizationsView.as_view()),
    path("auth/management/instructors/", views.InstructorsView.as_view()),
    path("auth/management/instructors/<uuid:user_id>/", views.InstructorDetailView.as_view()),
    path("auth/management/instructors/<uuid:user_id>/password/", views.InstructorPasswordView.as_view()),
]
