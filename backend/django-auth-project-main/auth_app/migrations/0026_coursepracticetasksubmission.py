from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('auth_app', '0025_merge_20260312_0036'),
    ]

    operations = [
        migrations.CreateModel(
            name='CoursePracticeTaskSubmission',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('submission_data', models.JSONField(blank=True, default=dict)),
                ('completed_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('enrollment', models.ForeignKey(on_delete=models.deletion.CASCADE, related_name='practice_task_submissions', to='auth_app.courseenrollment')),
                ('material', models.ForeignKey(on_delete=models.deletion.CASCADE, related_name='practice_task_submissions', to='auth_app.coursematerial')),
            ],
            options={
                'ordering': ['-updated_at'],
                'unique_together': {('enrollment', 'material')},
            },
        ),
    ]