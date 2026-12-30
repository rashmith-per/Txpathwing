from django.urls import path

from . import views

urlpatterns = [
    path("student/enrollments/", views.Enrollments.as_view()),
    path("student/checkout/", views.Checkout.as_view()),
    path("student/checkout/verify/", views.ConfirmPayment.as_view()),
]
