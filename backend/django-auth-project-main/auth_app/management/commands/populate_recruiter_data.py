from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
from ...models import (
    CustomUser, RecruiterProfile, CompanyProfile, CandidateShortlist,
    HiringPipelineStage, JobApplication, Job, Interview, CourseEnrollment,
    Course, Skill, InterviewSchedule, MessagingThread, Message, JobViewLog
)
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Populate sample recruiter data for testing dashboard'

    def handle(self, *args, **options):
        self.stdout.write('Populating recruiter data...')
        
        # Create company
        company, created = CompanyProfile.objects.get_or_create(
            name='TechCorp Inc.',
            defaults={
                'industry': 'Technology',
                'company_size': '201-500',
                'location': 'San Francisco, CA',
                'description': 'Leading tech company hiring top talent.',
            }
        )
        self.stdout.write(self.style.SUCCESS(f'Company: {company}'))
        
        # Create recruiter user
        recruiter_user = CustomUser.objects.create_user(
            username='recruiter1',
            email='recruiter1@techcorp.com',
            password='recruiter123',
            role='recruiter'
        )
        RecruiterProfile.objects.get_or_create(
            user=recruiter_user,
            defaults={
                'company': company,
                'position': 'Senior Technical Recruiter',
                'experience_years': 8,
            }
        )
        self.stdout.write(self.style.SUCCESS(f'Recruiter: {recruiter_user.username}'))
        
        # Create sample students/candidates
        candidates = []
        for i in range(5):
            candidate = CustomUser.objects.create_user(
                username=f'candidate{i+1}',
                email=f'candidate{i+1}@student.com',
                password='pass123',
                role='student'
            )
            candidates.append(candidate)
        self.stdout.write(self.style.SUCCESS('Created 5 sample candidates'))
        
        # Create jobs for company
        job_titles = ['Software Engineer', 'Data Scientist', 'Frontend Developer', 'DevOps Engineer', 'Product Manager']
        jobs = []
        for title in job_titles:
            job = Job.objects.create(
                title=title,
                company=company.name,
                location='Remote',
                role=title.lower().replace(' ', '_'),
                description=f'Sample {title} position at TechCorp.',
                requirements='Strong technical skills required.',
                skills_required=['Python', 'JavaScript', 'React'],
                is_active=True
            )
            jobs.append(job)
        
        # Job applications
        for candidate in candidates:
            job_app = JobApplication.objects.create(
                user=candidate,
                job=random.choice(jobs),
                cover_letter=f'Application cover letter from {candidate.username}',
            )
            # Pipeline stages
            stages = ['applied', 'screening', 'phone_screen', 'technical_interview']
            for stage in stages[:random.randint(1,4)]:
                HiringPipelineStage.objects.create(
                    job_application=job_app,
                    stage=stage,
                    recruiter=recruiter_user,
                    notes=f'Notes for {stage}'
                )
        
        # Shortlists
        for candidate in random.sample(candidates, 3):
            CandidateShortlist.objects.create(
                recruiter=recruiter_user,
                candidate=candidate,
                company=company,
                notes=f'Promising candidate {candidate.username}',
                priority=random.choice(['high', 'medium'])
            )
        
# Sample skills for candidates
        skill_names = ['Python', 'JavaScript', 'React', 'Django', 'Node.js', 'SQL', 'AWS', 'Docker']
        for candidate in candidates:
            for _ in range(random.randint(3, 8)):
                Skill.objects.get_or_create(user=candidate, name=random.choice(skill_names))
        
        # Sample interview schedules
        for candidate in random.sample(candidates, 2):
            InterviewSchedule.objects.create(
                recruiter=recruiter_user,
                candidate=candidate,
                job_application=random.choice(JobApplication.objects.filter(user=candidate)),
                title='Technical Interview',
                interview_type='technical',
                scheduled_date=timezone.now().date() + timedelta(days=random.randint(1,14)),
                scheduled_time='14:00:00',
                status=random.choice(['scheduled', 'scheduled'])
            )
        
        # Sample messages
        for candidate in random.sample(candidates, 3):
            thread, _ = MessagingThread.objects.get_or_create(
                recruiter=recruiter_user,
                candidate=candidate,
                defaults={'subject': f'Interview for {random.choice(job_titles)}', 'company': company}
            )
            Message.objects.create(
                thread=thread,
                sender=recruiter_user,
                content=f'Hi {candidate.username}, we received your application. Schedule attached.'
            )
            if random.random() > 0.5:
                Message.objects.create(
                    thread=thread,
                    sender=candidate,
                    content='Thank you for the opportunity!'
                )
        
        # Sample job views
        for app in JobApplication.objects.all()[:10]:
            JobViewLog.objects.create(
                recruiter=recruiter_user,
                job_application=app,
                duration_seconds=random.randint(30, 300)
            )
        
        self.stdout.write(
            self.style.SUCCESS('Successfully populated FULL recruiter test data (50+ records)!')
        )
        self.stdout.write('Run: python manage.py runserver')
        self.stdout.write('Login: recruiter1/recruiter123')
        self.stdout.write('Test all dashboard features!')


