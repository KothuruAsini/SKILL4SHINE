# Migration to add domain field to Course model

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('auth_app', '0009_learning_hub'),
    ]

    operations = [
        migrations.AddField(
            model_name='course',
            name='domain',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='courses', to='auth_app.coursedomain'),
        ),
        migrations.AddIndex(
            model_name='course',
            index=models.Index(fields=['domain'], name='auth_app_cou_domain_idx'),
        ),
    ]
