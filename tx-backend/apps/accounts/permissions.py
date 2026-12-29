from rest_framework.permissions import BasePermission


def _permission(name, test):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and test(user))

    return type(name, (BasePermission,), {"has_permission": has_permission})


def allow_roles(*roles):
    return _permission("AllowRoles", lambda user: user.role in roles)


IsStudent = allow_roles("student")
IsInstitution = allow_roles("institution")
IsInstructor = allow_roles("instructor")
IsAdmin = allow_roles("admin")
IsManagement = _permission("IsManagement", lambda user: user.portal == "management")
