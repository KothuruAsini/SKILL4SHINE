from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('auth_app', '0019_resumedraft'),
    ]

    operations = [
        migrations.CreateModel(
            name='ProfileAttachment',
            fields=[
                ('id', models.AutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('file', models.FileField(blank=True, null=True, upload_to='attachments/')),
                ('original_filename', models.CharField(blank=True, default='', max_length=255)),
                ('file_size', models.IntegerField(default=0)),
                ('attachment_type', models.CharField(default='general', max_length=50)),
                ('is_deleted', models.BooleanField(default=False)),
                ('uploaded_at', models.DateTimeField(auto_now_add=True)),
                ('deleted_at', models.DateTimeField(blank=True, null=True)),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='profile_attachments', to='auth_app.customuser')),
            ],
            options={
                'ordering': ['-uploaded_at'],
            },
        ),
        migrations.AddIndex(
            model_name='profileattachment',
            index=models.Index(fields=['user', '-uploaded_at'], name='auth_app_pr_user_id_7f6e8f_idx'),
        ),
        migrations.AddIndex(
            model_name='profileattachment',
            index=models.Index(fields=['user', 'is_deleted'], name='auth_app_pr_user_id_c4f2c1_idx'),
        ),
    ]
