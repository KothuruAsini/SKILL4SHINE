from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('auth_app', '0021_coverletterdraft_and_more'),
    ]

    operations = [
        migrations.CreateModel(
            name='UserRecentActivity',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('label', models.CharField(max_length=120)),
                ('details', models.CharField(blank=True, max_length=255, null=True)),
                ('route', models.CharField(max_length=255)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='recent_activity', to='auth_app.customuser')),
            ],
            options={
                'ordering': ['-updated_at'],
            },
        ),
    ]
