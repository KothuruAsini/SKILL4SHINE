# Generated migration file for Learning Hub models

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('auth_app', '0008_job_jobapplication'),
    ]

    operations = [
        migrations.CreateModel(
            name='CourseDomain',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=100, unique=True)),
                ('slug', models.SlugField(unique=True)),
                ('description', models.TextField()),
                ('icon', models.CharField(help_text='FontAwesome icon class or emoji', max_length=100)),
                ('color', models.CharField(default='#6366f1', help_text='Hex color for the domain', max_length=20)),
                ('order', models.IntegerField(default=0)),
            ],
            options={
                'ordering': ['order', 'name'],
            },
        ),
        migrations.CreateModel(
            name='CourseVideo',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=300)),
                ('description', models.TextField()),
                ('video_url', models.URLField()),
                ('duration_minutes', models.IntegerField()),
                ('thumbnail_url', models.URLField(blank=True, null=True)),
                ('transcript', models.TextField(blank=True, null=True)),
                ('key_topics', models.JSONField(default=list)),
                ('difficulty', models.CharField(choices=[('beginner', 'Beginner'), ('intermediate', 'Intermediate'), ('hard', 'Hard'), ('expert', 'Expert')], default='beginner', max_length=20)),
                ('views_count', models.IntegerField(default=0)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='TheoryConcept',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=300)),
                ('description', models.TextField()),
                ('detailed_explanation', models.TextField()),
                ('domain', models.CharField(max_length=100)),
                ('topic', models.CharField(max_length=200)),
                ('difficulty', models.CharField(choices=[('beginner', 'Beginner'), ('intermediate', 'Intermediate'), ('hard', 'Hard'), ('expert', 'Expert')], default='beginner', max_length=20)),
                ('code_example', models.TextField(blank=True, null=True)),
                ('visual_diagram_url', models.URLField(blank=True, null=True)),
                ('real_world_examples', models.JSONField(default=list)),
                ('prerequisites', models.JSONField(default=list)),
                ('related_concepts', models.JSONField(default=list)),
                ('importance_score', models.IntegerField(default=5, help_text='1-10 importance for interviews')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'ordering': ['domain', 'topic', 'title'],
            },
        ),
        migrations.CreateModel(
            name='CourseMaterial',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('material_type', models.CharField(choices=[('video', 'Video'), ('concept', 'Concept')], max_length=20)),
                ('order', models.IntegerField(default=0)),
                ('concept', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, to='auth_app.theoryconcept')),
                ('course', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='materials', to='auth_app.course')),
                ('video', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, to='auth_app.coursevideo')),
            ],
            options={
                'ordering': ['order'],
            },
        ),
        migrations.CreateModel(
            name='CourseLessonProgress',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('is_completed', models.BooleanField(default=False)),
                ('completed_at', models.DateTimeField(blank=True, null=True)),
                ('time_spent_seconds', models.IntegerField(default=0)),
                ('last_viewed_at', models.DateTimeField(auto_now=True)),
                ('video_progress_percent', models.IntegerField(default=0)),
                ('enrollment', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='material_progress', to='auth_app.courseenrollment')),
                ('material', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to='auth_app.coursematerial')),
            ],
            options={
                'ordering': ['material__order'],
            },
        ),
        migrations.AddIndex(
            model_name='theoryconcept',
            index=models.Index(fields=['domain', 'difficulty'], name='auth_app_the_domain__idx'),
        ),
        migrations.AddIndex(
            model_name='theoryconcept',
            index=models.Index(fields=['topic'], name='auth_app_the_topic_idx'),
        ),
        migrations.AddIndex(
            model_name='coursevideo',
            index=models.Index(fields=['difficulty'], name='auth_app_cou_difficu_idx'),
        ),
        migrations.AddIndex(
            model_name='coursevideo',
            index=models.Index(fields=['-views_count'], name='auth_app_cou_views_c_idx'),
        ),
        migrations.AlterUniqueTogether(
            name='coursematerial',
            unique_together={('course', 'material_type', 'video', 'concept')},
        ),
        migrations.AlterUniqueTogether(
            name='courselessonprogress',
            unique_together={('enrollment', 'material')},
        ),
    ]
