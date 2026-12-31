from django.db import models


class Organization(models.Model):
    """A college or company. It starts as a request and becomes a member once approved."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    logo = models.TextField(blank=True)  # a data: URL, so no file storage is needed
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    is_training_centre = models.BooleanField(default=False)  # TX Pathwing's own
    created_at = models.DateTimeField(auto_now_add=True)
    decided_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "organizations"

    @classmethod
    def training_centre(cls):
        return cls.objects.get_or_create(
            is_training_centre=True,
            defaults={"name": "TX Pathwing", "email": "", "phone": "", "status": cls.Status.APPROVED},
        )[0]
