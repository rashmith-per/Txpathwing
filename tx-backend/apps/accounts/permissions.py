from rest_framework.permissions import BasePermission

from .models import User


class HasRole(BasePermission):
    """Allow access only to authenticated users with one of the specified roles."""

    allowed_roles = ()

    def has_permission(self, request, view):
        user = getattr(request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return False
        if not self.allowed_roles:
            return True
        return user.role in self.allowed_roles


class IsStudent(HasRole):
    allowed_roles = (User.Role.STUDENT,)


class IsInstructor(HasRole):
    allowed_roles = (User.Role.INSTRUCTOR,)


class IsInstitution(HasRole):
    allowed_roles = (User.Role.INSTITUTION,)


class IsAdmin(HasRole):
    allowed_roles = (User.Role.ADMIN,)

    def has_permission(self, request, view):
        user = getattr(request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return False
        return user.role == User.Role.ADMIN or bool(getattr(user, "is_superuser", False))


def allow_roles(*roles):
    """Factory helper for views needing multiple roles, e.g. allow_roles('instructor', 'admin')."""
    return type(
        "DynamicRolePermission",
        (HasRole,),
        {"allowed_roles": tuple(roles)},
    )
