from django.db import migrations, models


def rename_kind(old, new):
    def forwards(apps, schema_editor):
        apps.get_model("blog", "Post").objects.filter(kind=old).update(kind=new)

    return forwards


class Migration(migrations.Migration):

    dependencies = [("blog", "0002_experience_kind")]

    operations = [
        migrations.AlterModelTable(name="post", table="blog_and_stories"),
        migrations.AlterField(
            model_name="post",
            name="kind",
            field=models.CharField(choices=[("blog", "blog"), ("story", "story")], default="blog", max_length=10),
        ),
        migrations.RunPython(rename_kind("experience", "story"), rename_kind("story", "experience")),
    ]
