"""Events moved to the `event` app (no table changes), and the price moved to the catalog."""

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("courses_and_events", "0006_event_registrations"),
        ("catalog", "0001_initial"),
        ("event", "0001_initial"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(state_operations=[
            migrations.DeleteModel(name="BootcampRegistration"),
            migrations.DeleteModel(name="IndustrialTrainingRegistration"),
            migrations.DeleteModel(name="WebinarRegistration"),
            migrations.DeleteModel(name="WorkshopRegistration"),
            migrations.DeleteModel(name="Event"),
        ]),
        migrations.RemoveField(model_name="course", name="price"),
    ]
