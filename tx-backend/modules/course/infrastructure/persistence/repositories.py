from .models import Course


def courses_for(user):
    """Admins see every course, instructors their own, students the upcoming ones."""
    courses = Course.objects.all()
    if user.role == "admin":
        return courses
    if user.role == "instructor":
        return courses.filter(assigned_instructor=user)
    return courses.filter(status="Upcoming")
