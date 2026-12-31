from django.urls import path

from . import views

urlpatterns = [
    path("organizations/join/", views.join),
    path("superadmin/organizations/", views.organizations),
    path("superadmin/organizations/<int:pk>/approve/", views.approve),
    path("superadmin/organizations/<int:pk>/reject/", views.reject),
    path("superadmin/organizations/<int:pk>/admins/", views.add_admin),
    path("superadmin/admins/<int:pk>/", views.admin_account),
]
