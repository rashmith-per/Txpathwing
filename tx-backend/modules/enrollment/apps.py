from django.apps import AppConfig


class EnrollmentConfig(AppConfig):
    name = "modules.enrollment"
    label = "enrollments"  # the tables and migration history predate the folder name

    def ready(self):
        from modules.course.events import CourseInstructorChanged
        from modules.learner.events import StudentDetailsChanged
        from modules.payment.events import PaymentVerified
        from modules.staff.events import InstructorRenamed
        from shared.application.event_bus import bus

        from .container import enrolment
        from .subscribers import course_reassigned, instructor_renamed, student_changed

        bus.subscribe(PaymentVerified, enrolment.grant)
        bus.subscribe(StudentDetailsChanged, student_changed)
        bus.subscribe(InstructorRenamed, instructor_renamed)
        bus.subscribe(CourseInstructorChanged, course_reassigned)
