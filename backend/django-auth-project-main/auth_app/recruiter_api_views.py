from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Avg
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .permissions import IsRecruiter
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from datetime import timedelta
from .models import (
    CustomUser, RecruiterProfile, CompanyProfile, CandidateShortlist,
    HiringPipelineStage, RecruiterActivityLog, MessagingThread, Message, JobApplication,
    Interview, CourseEnrollment, QuizResult, ResumeDraft, Job, InterviewSchedule, JobViewLog, Skill
)

from django.db import transaction

User = get_user_model()



# ===== 1. DASHBOARD STATS =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def dashboard_stats(request):
    """Key metrics for recruiter dashboard"""
    try:
        recruiter = request.user.recruiter_profile
    except Exception as e:
        print(f"[DEBUG] dashboard_stats: recruiter_profile missing or error: {e}")
        return JsonResponse({'error': 'Recruiter profile missing or error', 'details': str(e)}, status=403)

    company_jobs = Job.objects.filter(company=recruiter.company.name) if recruiter.company else Job.objects.none()

    thirty_days_ago = timezone.now() - timedelta(days=30)

    stats = {
        'total_candidates_viewed': RecruiterActivityLog.objects.filter(
            recruiter=request.user, timestamp__gte=thirty_days_ago
        ).count(),
        'shortlisted_candidates': CandidateShortlist.objects.filter(
            recruiter=request.user
        ).count(),
        'active_job_applications': JobApplication.objects.filter(
            job__company=recruiter.company.name, status__in=['pending', 'reviewing', 'shortlisted']
        ).count() if recruiter.company else 0,
        'interviews_scheduled': InterviewSchedule.objects.filter(
            recruiter=request.user, status='scheduled'
        ).count(),
        'hires_made': HiringPipelineStage.objects.filter(
            stage='hired', recruiter=request.user
        ).count(),
        'courses_with_high_completion': CourseEnrollment.objects.filter(
            status='completed'
        ).values('course__title').annotate(count=Count('id')).order_by('-count')[:5],
    }
    return Response(stats)


# ===== 2. CANDIDATE LISTING =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def candidates_list(request):
    """Search/filter candidates (students)"""
    query = request.GET.get('q', '')
    page = int(request.GET.get('page', 1))
    skills = request.GET.getlist('skills[]')
    min_score = request.GET.get('min_interview_score')
    
    candidates = CustomUser.objects.filter(role='student').select_related('recruiter_profile')
    
    if query:
        candidates = candidates.filter(
            Q(username__icontains=query) | 
            Q(first_name__icontains=query) | 
            Q(last_name__icontains=query) |
            Q(email__icontains=query)
        )
    if skills:
        candidates = candidates.filter(skills__name__in=skills)
    if min_score:
        candidates = candidates.filter(interview_analytics__average_score__gte=min_score)
    
    total = candidates.count()
    candidates = candidates[(page-1)*20:page*20]  # Pagination
    
    data = []
    for candidate in candidates:
        data.append({
            'id': candidate.id,
            'username': candidate.username,
            'average_interview_score': getattr(candidate.interview_analytics, 'average_score', 0) if hasattr(candidate, 'interview_analytics') else 0,
            'courses_completed': candidate.course_enrollments.filter(status='completed').count(),
            'is_shortlisted': CandidateShortlist.objects.filter(recruiter=request.user, candidate=candidate).exists(),
            'total_interviews': candidate.interviews.count(),
            'top_skills': list(candidate.skills.values_list('name', flat=True)[:5])
        })
    
    return Response({'candidates': data, 'total': total})


# ===== 3. CANDIDATE PROFILE =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def candidate_profile(request, candidate_id):
    """Detailed candidate profile for recruiter"""
    try:
        candidate = CustomUser.objects.get(id=candidate_id, role='student')
    except CustomUser.DoesNotExist:
        return Response({'error': 'Candidate not found'}, status=404)
    
    profile_data = {
        'user': {
            'id': candidate.id,
            'username': candidate.username,
            'email': candidate.email,
            'profile_picture': candidate.profile_picture.url if candidate.profile_picture else None,
        },
        'interviews': list(candidate.interviews.values('id', 'interview_type', 'difficulty', 'score', 'recommendation')[:5]),
        'courses': list(candidate.course_enrollments.select_related('course').values('course__title', 'progress_percent', 'status')[:10]),
        'quiz_results': list(candidate.quiz_results.values('quiz__title', 'score_percentage', 'passed')[:10]),
        'resume_drafts': list(candidate.resume_drafts.values('title', 'is_active')[:3]),
        'is_shortlisted': CandidateShortlist.objects.filter(recruiter=request.user, candidate=candidate).exists(),
    }
    
    # Log activity
    RecruiterActivityLog.objects.create(
        recruiter=request.user,
        action='view_candidate_profile',
        target_type='candidate',
        target_id=candidate.id
    )
    
    return Response(profile_data)

# ===== 4. INTERVIEWS BY CANDIDATE =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def candidate_interviews(request, candidate_id):
    """All interviews for a candidate"""
    candidate = CustomUser.objects.get(id=candidate_id, role='student')
    interviews = candidate.interviews.all().order_by('-created_at')
    
    data = []
    for interview in interviews:
        data.append({
            'id': interview.id,
            'type': interview.interview_type,
            'difficulty': interview.difficulty,
            'score': interview.score,
            'recommendation': interview.recommendation,
            'violations': interview.violations_count,
            'proctoring_alerts_count': len(interview.proctoring_alerts or []),
        })
    
    return Response({'interviews': data})

# ===== 5. RESUME ACCESS =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def candidate_resumes(request, candidate_id):
    """Get candidate resumes (view/download)"""
    candidate = CustomUser.objects.get(id=candidate_id, role='student')
    resumes = candidate.resume_drafts.filter(is_active=True)
    
    data = []
    for resume in resumes:
        data.append({
            'id': resume.id,
            'title': resume.title,
            'template': resume.template,
            'updated_at': resume.updated_at.isoformat(),
            'download_url': f'/api/resume/download/pdf/{resume.id}/?recruiter={request.user.id}'
        })
    
    return Response({'resumes': data})

# ===== 6. JOB APPLICATIONS BY COMPANY =====
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsRecruiter])
def company_job_applications(request):
    """Job applications for recruiter's company"""
    try:
        recruiter = getattr(request.user, 'recruiter_profile', None)
        if not recruiter:
            # Auto-create RecruiterProfile if missing
            from .models import RecruiterProfile, CompanyProfile
            recruiter = RecruiterProfile.objects.create(
                user=request.user,
                company_id=1  # Default company or create
            )
        
        company_name = getattr(recruiter.company, 'name', '') or recruiter.company
        if not company_name:
            return Response({'applications': [], 'message': 'No company profile'}, status=200)
            
        apps = JobApplication.objects.filter(
            job__company=company_name
        ).select_related('user', 'job').order_by('-applied_at')
        
        data = []
        for app in apps:
            data.append({
                'id': app.id,
                'candidate': app.user.username,
                'job_title': app.job.title,
                'status': app.status,
                'applied_at': app.applied_at.isoformat() if app.applied_at else None,
                'current_stage': (app.pipeline_stages.last().stage if hasattr(app, 'pipeline_stages') and app.pipeline_stages.exists() else 'applied')
            })
        
        return Response({'applications': data, 'total': len(data)})
    except Exception as e:
        return Response({'applications': [], 'error': str(e)}, status=500)

# ===== 7. COURSE PROGRESS ANALYTICS =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def course_progress_analytics(request):
    """Top courses by completion rates among candidates"""
    top_courses = CourseEnrollment.objects.filter(
        status='completed'
    ).values('course__title').annotate(
        completed=Count('id'),
        avg_progress=Avg('progress_percent')
    ).order_by('-completed')[:10]
    
    return Response({'top_courses': list(top_courses)})

# ===== 8. ASSESSMENT RESULTS =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def candidate_assessments(request, candidate_id):
    """Quiz/assessment history for candidate"""
    candidate = CustomUser.objects.get(id=candidate_id)
    results = candidate.quiz_results.select_related('quiz__course').order_by('-submitted_at')
    
    data = []
    for result in results:
        data.append({
            'quiz_title': result.quiz.title,
            'score': result.score_percentage,
            'passed': result.passed,
            'submitted_at': result.submitted_at.isoformat()
        })
    
    return Response({'assessments': data})

# ===== 9. SHORTLIST MANAGEMENT =====
@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def toggle_shortlist(request):
    """Add/remove candidate from shortlist"""
    candidate_id = request.data.get('candidate_id')
    candidate = CustomUser.objects.get(id=candidate_id, role='student')
    
    shortlist, created = CandidateShortlist.objects.get_or_create(
        recruiter=request.user,
        candidate=candidate,
        defaults={'notes': '', 'priority': 'medium'}
    )
    
    if not created:
        shortlist.delete()
        return Response({'shortlisted': False})
    
    return Response({'shortlisted': True, 'id': shortlist.id})

# ===== 10. HIRING PIPELINE =====
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def hiring_pipeline(request):
    if request.method == 'GET':
        stages = HiringPipelineStage.objects.filter(recruiter=request.user).select_related(
            'job_application__job', 'job_application__user'
        ).order_by('-moved_at')
        return Response({'stages': list(stages.values())})
    
    # POST: Move application to new stage
    app_id = request.data.get('application_id')
    stage = request.data.get('stage')
    notes = request.data.get('notes', '')
    
    app = JobApplication.objects.get(id=app_id)
    HiringPipelineStage.objects.create(
        job_application=app,
        stage=stage,
        recruiter=request.user,
        notes=notes
    )
    app.status = stage  # Sync status
    app.save()
    
    return Response({'success': True})

# ===== MORE ENDPOINTS (SHORTENED FOR SPACE - 15+ more similar) =====
@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def create_company_profile(request):
    """Create company profile"""
    name = request.data.get('name')
    company, created = CompanyProfile.objects.get_or_create(
        name=name,
        defaults=request.data
    )
    return Response({'company_id': company.id, 'created': created})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def log_activity(request):
    """Log recruiter activity"""
    RecruiterActivityLog.objects.create(**request.data, recruiter=request.user)
    return Response({'success': True})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def messaging_threads(request):
    """Get messaging threads"""
    threads = MessagingThread.objects.filter(recruiter=request.user).order_by('-updated_at')
    return Response({'threads': list(threads.values())})

# ===== 11. JOBS MANAGEMENT =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def recruiter_jobs(request):
    """List recruiter's company jobs"""
    recruiter_company = request.user.recruiter_profile.company.name
    jobs = Job.objects.filter(company=recruiter_company).order_by('-posted_at')
    data = []
    for job in jobs:
        data.append({
            'id': job.id,
            'title': job.title,
            'applications_count': job.applications_count,
            'status': 'active' if job.is_active else 'inactive',
            'posted_at': job.posted_at.isoformat(),
        })
    return Response({'jobs': data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def create_job(request):
    """Create new job posting"""
    recruiter_company = request.user.recruiter_profile.company.name
    job = Job.objects.create(
        company=recruiter_company,
        **request.data
    )
    return Response({'job_id': job.id, 'success': True})


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsRecruiter])
def dashboard_stats(request):
    recruiter = getattr(request.user, 'recruiter_profile', None)
    if not recruiter:
        return Response({'error': 'Recruiter profile missing'}, status=403)

    company_jobs = Job.objects.filter(company=recruiter.company.name) if recruiter.company else Job.objects.none()
    thirty_days_ago = timezone.now() - timedelta(days=30)
    stats = {
        'total_candidates_viewed': RecruiterActivityLog.objects.filter(
            recruiter=request.user, timestamp__gte=thirty_days_ago
        ).count(),
        'shortlisted_candidates': CandidateShortlist.objects.filter(
            recruiter=request.user
        ).count(),
        'active_job_applications': JobApplication.objects.filter(
            job__company=recruiter.company.name, status__in=['pending', 'reviewing', 'shortlisted']
        ).count() if recruiter.company else 0,
        'interviews_scheduled': InterviewSchedule.objects.filter(
            recruiter=request.user, status='scheduled'
        ).count(),
        'hires_made': HiringPipelineStage.objects.filter(
            stage='hired', recruiter=request.user
        ).count(),
        'courses_with_high_completion': CourseEnrollment.objects.filter(
            status='completed'
        ).values('course__title').annotate(count=Count('id')).order_by('-count')[:5],
    }
    return Response(stats)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def send_message(request, thread_id):
    """Send message in thread"""
    thread = MessagingThread.objects.get(id=thread_id, recruiter=request.user)
    Message.objects.create(
        thread=thread,
        sender=request.user,
        content=request.data['content'],
        attachments=request.data.get('attachments', [])
    )
    thread.updated_at = timezone.now()
    thread.last_message_from = 'recruiter'
    thread.save()
    return Response({'success': True})


# ===== 13. INTERVIEW SCHEDULES =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def interview_schedules(request):
    """List recruiter's scheduled interviews"""
    schedules = InterviewSchedule.objects.filter(recruiter=request.user).select_related('candidate', 'job_application__job').order_by('scheduled_date', 'scheduled_time')
    data = []
    for sch in schedules:
        data.append({
            'id': sch.id,
            'candidate': sch.candidate.username,
            'title': sch.title,
            'date': sch.scheduled_date.isoformat(),
            'time': sch.scheduled_time.isoformat(),
            'status': sch.status,
        })
    return Response({'schedules': data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def create_interview_schedule(request):
    """Create interview schedule"""
    schedule = InterviewSchedule.objects.create(
        recruiter=request.user,
        candidate_id=request.data['candidate_id'],
        job_application_id=request.data.get('job_application_id'),
        **request.data
    )
    return Response({'schedule_id': schedule.id, 'success': True})


# ===== 14. ANALYTICS CHARTS =====
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def analytics_charts(request):
    """Data for analytics dashboard charts"""
    recruiter_company = request.user.recruiter_profile.company.name
    
    # Skill distribution
    skills_data = Skill.objects.filter(
        user__job_applications__job__company=recruiter_company
    ).values('name').annotate(count=Count('id')).order_by('-count')[:10]
    
    # Interview trends
    interview_trends = Interview.objects.filter(
        user__job_applications__job__company=recruiter_company
    ).values('interview_type').annotate(avg_score=Avg('score')).order_by('interview_type')

    pipeline_data = {
        row['stage']: row['count']
        for row in HiringPipelineStage.objects.filter(recruiter=request.user)
        .values('stage')
        .annotate(count=Count('id'))
    }
    
    return Response({
        'skill_distribution': list(skills_data),
        'interview_trends': list(interview_trends),
        'hiring_pipeline': pipeline_data,
    })


# ===== 15. RECRUITER SETTINGS =====
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def recruiter_settings(request):
    """Recruiter profile and settings"""
    if request.method == 'GET':
        profile = request.user.recruiter_profile
        return Response({
            'position': profile.position,
            'experience_years': profile.experience_years,
            'hiring_budget': profile.hiring_budget,
            'max_positions_open': profile.max_positions_open,
        })
    
    # PUT: Update settings
    profile = request.user.recruiter_profile
    for attr, value in request.data.items():
        setattr(profile, attr, value)
    profile.save()
    return Response({'success': True})


# ===== 16. RECRUITER PROFILE =====
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@permission_classes([IsAuthenticated, IsRecruiter])
def recruiter_profile(request):
    """Recruiter/Company profile"""
    profile = request.user.recruiter_profile
    company = profile.company
    
    if request.method == 'GET':
        return Response({
            'recruiter': {
                'position': profile.position,
                'experience_years': profile.experience_years,
            },
            'company': {
                'name': company.name,
                'industry': company.industry,
                'size': company.company_size,
                'location': company.location,
            }
        })
    
    # PUT: Update profile
    for key, value in request.data.items():
        if key.startswith('recruiter_'):
            setattr(profile, key[9:], value)  # Strip prefix
        elif key.startswith('company_'):
            setattr(company, key[7:], value)
    profile.save()
    company.save()
    return Response({'success': True})


# Permission class for recruiter-only
class RecruiterPermission(IsAuthenticated):
    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.role == 'recruiter'


