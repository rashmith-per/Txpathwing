from django.urls import path

from . import views

urlpatterns = [
    path("catalog/courses/", views.PublicCourseList.as_view()),
    path("catalog/courses/<uuid:pk>/", views.PublicCourseDetail.as_view()),
    path("courses/", views.CourseList.as_view()),
    path("courses/<uuid:pk>/", views.CourseDetail.as_view()),
    path("events/", views.EventList.as_view()),
    path("events/<uuid:pk>/", views.EventDetail.as_view()),
]
