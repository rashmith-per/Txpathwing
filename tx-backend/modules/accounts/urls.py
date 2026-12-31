from django.urls import path

from . import views

urlpatterns = [
    path("auth/login/", views.login),
    path("auth/superadmin/login/", views.superadmin_login),
    path("auth/me/", views.me),
    path("auth/password/", views.change_password),
    path("auth/organization/", views.organization),
    path("admin/instructors/", views.instructors),
    path("admin/instructors/<int:pk>/", views.instructor),
    path("instructor/students/", views.students),
    path("instructor/students/<int:pk>/", views.student),
]
