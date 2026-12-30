"""Rules of courses."""


def assignment_error(instructor, current):
    """A deactivated instructor keeps their courses but cannot be given new ones."""
    if instructor and not instructor.is_active and instructor != current:
        return "This instructor account is deactivated."
    return ""
