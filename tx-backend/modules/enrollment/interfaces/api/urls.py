from django.urls import path

from . import views

urlpatterns = [
    path("instructor/enrollments/", views.InstructorEnrollments.as_view()),
    path("student/enrollments/", views.Enrollments.as_view()),
    path("student/checkout/", views.Checkout.as_view()),
    path("student/checkout/verify/", views.ConfirmPayment.as_view()),
]
