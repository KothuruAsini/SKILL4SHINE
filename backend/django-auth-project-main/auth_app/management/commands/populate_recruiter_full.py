from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta, date
from ...models import (
    CustomUser, RecruiterProfile, CompanyProfile, CandidateShortlist,
    HiringPipelineStage, JobApplication, Job, Interview, CourseEnrollment,
    Course, Skill, InterviewSchedule, MessagingThread, Message, JobViewLog
)
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Populate FULL sample recruiter data (50 candidates, messages, schedules)'

    def handle(self, *args, **options):
        self.stdout.write('Populating FULL recruiter data...')
        
        companies = ['TechCorp', 'FinServe', 'HealthAI', 'DataNova']
        job_titles = ['Software Engineer', 'Data Scientist', 'Frontend Developer', 'DevOps Engineer', 'Product Manager', 'Backend Engineer', 'UI/UX Designer', 'QA Engineer']
        skill_names = ['Python', 'JavaScript', 'React', 'Django', 'Node.js', 'SQL', 'AWS', 'Docker', 'Kubernetes', 'MongoDB', 'Redis', 'Git']
        
        # Create companies
        for company_name in companies:
            CompanyProfile.objects.get_or_create(
                name=company_name,
                defaults={
                    'industry': random.choice(['Technology', 'Finance', 'Healthcare', 'Data']),
                    'company_size': random.choice(['51-200', '201-500', '500+']),
                    'location': random.choice(['San Francisco', 'New York', 'Remote', 'London']),
                    'description': f'{company_name} - Leading company hiring top talent.',
                }
            )
        
        # Create recruiter
        recruiter, _ = CustomUser.objects.get_or_create(
            username='recruiter1', role='recruiter',
            defaults={'email': 'recruiter1@techcorp.com', 'password': 'recruiter123'}
        )
        company = CompanyProfile.objects.get(name='TechCorp')
        RecruiterProfile.objects.get_or_create(
            user=recruiter,
            defaults={'company': company, 'position': 'Senior Recruiter', 'experience_years': 8}
        )
        
        # Create 50 candidates
        candidates = []
        for i in range(50):
            candidate = CustomUser.objects.create_user(
                username=f'candidate{i+1}',
                email=f'candidate{i+1}@skillhire.com',
                password='pass123',
                role='student'
            )
            # Random skills
            for _ in range(random.randint(3, 10)):
                Skill.objects.get_or_create(user=candidate, name=random.choice(skill_names))
            
            # Random courses/interviews
            for _ in range(random.randint(2, 12)):
                Interview.objects.create(
                    user=candidate,
                    interview_type=random.choice(['technical', 'behavioral']),
                    difficulty=random.choice(['intermediate', 'hard']),
                    score=random.randint(60, 95),
                    recommendation=random.choice(['hire', 'no_hire'])
                )
            
            candidates.append(candidate)
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(candidates)} candidates with skills/interviews'))
        
        # Create 20 jobs
        jobs = []
        for i in range(20):
            job_type = random.choice(['full_time', 'part_time', 'contract', 'internship'])
            job = Job.objects.create(
                title=random.choice(job_titles),
                company=company.name,
                location=random.choice(['Remote', 'Hybrid', 'Onsite']),
                role=random.choice(['frontend', 'backend', 'fullstack', 'devops']),
                job_type=job_type,
                description=f'Exciting {random.choice(job_titles)} role at TechCorp.',
                skills_required=random.sample(skill_names, 5),
                salary_range=f"${random.randint(80, 200)}k - ${random.randint(120, 300)}k"
            )
            jobs.append(job)
        
        # Add sample certifications to candidates
        cert_issuers = ['Coursera', 'Udemy', 'Google', 'AWS', 'Microsoft', 'Cisco']
        cert_titles = ['Python for Data Science', 'React Developer', 'AWS Cloud Practitioner', 'Google Data Analytics', 'Machine Learning', 'Cybersecurity Fundamentals']
        for candidate in candidates:
            for _ in range(random.randint(1, 4)):
                Certificate.objects.create(
                    user=candidate,
                    title=random.choice(cert_titles),
                    issuer=random.choice(cert_issuers),
                    date=f"{random.randint(2020, 2024)}",
                    credential_id=f"CERT-{random.randint(10000, 99999)}",
                    link=f"https://cert.example.com/{random.randint(1000, 9999)}"
                )
        
        self.stdout.write(self.style.SUCCESS('Added sample certifications to candidates'))
        
        # Job applications & pipeline (100+)
        for candidate in candidates:
            for _ in range(random.randint(1, 4)):
                job_app = JobApplication.objects.create(
                    user=candidate,
                    job=random.choice(jobs),
                    status=random.choice(['pending', 'shortlisted', 'interview'])
                )
                # Pipeline stages
                stages = ['applied', 'screening', 'interview', 'offer']
                for stage in stages[:random.randint(1, 4)]:
                    HiringPipelineStage.objects.create(
                        job_application=job_app,
                        stage=stage,
                        recruiter=recruiter,
                        notes=f'Candidate {candidate.username} - {stage} notes'
                    )
        
        # Shortlists (25 random)
        shortlist_candidates = random.sample(candidates, 25)
        for candidate in shortlist_candidates:
            CandidateShortlist.objects.create(
                recruiter=recruiter,
                candidate=candidate,
                company=company,
                priority=random.choice(['high', 'medium']),
                notes=f'High potential - {random.choice(skill_names)} expert'
            )
        
        # Interview schedules (10)
        for candidate in random.sample(candidates, 10):
            InterviewSchedule.objects.create(
                recruiter=recruiter,
                candidate=candidate,
                title=f'{random.choice(["Technical", "Behavioral"])} Interview',
                interview_type=random.choice(['technical', 'behavioral']),
                scheduled_date=date.today() + timedelta(days=random.randint(1, 30)),
                scheduled_time=f"{random.randint(9, 17)}:00:00",
                status='scheduled'
            )
        
        # Messaging threads & messages (15 threads)
        for candidate in random.sample(candidates, 15):
            thread = MessagingThread.objects.get_or_create(
                recruiter=recruiter,
                candidate=candidate,
                defaults={'subject': f'Application Update - {random.choice(job_titles)}', 'company': company}
            )[0]
            
            # 2-5 messages per thread
            for _ in range(random.randint(2, 5)):
                sender = random.choice([recruiter, candidate])
                Message.objects.create(
                    thread=thread,
                    sender=sender,
                    content=f'Message from {sender.username}: Follow-up on application status.'
                )
        
        # Job views (50)
        for app in random.sample(list(JobApplication.objects.all()), 50):
            JobViewLog.objects.create(
                recruiter=recruiter,
                job_application=app,
                duration_seconds=random.randint(45, 420),
                notes=random.choice(['Reviewed resume', 'Good fit', 'Schedule call'])
            )
        
        self.stdout.write(self.style.SUCCESS('✅ FULL Recruiter Dashboard populated! 50 candidates, 20 jobs, pipelines, shortlists, schedules, messages, views'))
        self.stdout.write('🚀 Login: recruiter1 / recruiter123')
        self.stdout.write('🌐 Backend ready: python manage.py runserver')

