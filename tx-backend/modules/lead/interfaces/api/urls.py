from django.urls import path

from . import views

urlpatterns = [
    path("enquiries/", views.SendEnquiry.as_view()),
    path("enquiries/contact/", views.SendContactEnquiry.as_view()),
    path("enquiries/all/", views.EnquiryList.as_view()),
]
