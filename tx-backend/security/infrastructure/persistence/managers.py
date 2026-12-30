from django.contrib.auth.base_user import BaseUserManager


class UserManager(BaseUserManager):
    """Email is the login name; it is stored lowercased."""

    def create_user(self, email, password=None, **fields):
        if not email:
            raise ValueError("An email address is required.")
        user = self.model(email=email.strip().lower(), **fields)
        user.set_password(password)  # None gives an unusable password
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **fields):
        fields.update(portal="management", role="admin", is_staff=True, is_superuser=True)
        return self.create_user(email, password, **fields)
