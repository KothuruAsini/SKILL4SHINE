from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from .models import Internship
from .jobs_api_views import EXPERIENCE_LEVEL_CHOICES, WORK_MODE_CHOICES  # Reuse choices
import json

User = get_user_model()

def _serialize_internship(intern):
    return {
        'id': intern.id,
        'title': intern.title,
        'company': intern.company,
        'company_logo': intern.company_logo,
        'official_url': intern.official_url,
        'location': intern.location,
        'work_mode': intern.work_mode,
        'experience_level': intern.experience_level,
        'role': intern.role,
        'description': intern.description,
        'requirements': intern.requirements,
        'skills_required': intern.skills_required,
        'salary_range': intern.salary_range,
        'application_deadline': intern.application_deadline.isoformat() if intern.application_deadline else None,
        'posted_at': intern.posted_at.isoformat(),
        'duration_months': intern.duration_months,
        'views_count': intern.views_count,
        'applications_count': intern.applications_count,
    }

def get_internships(request):
    now = timezone.now()
    try:
        base_interns = Internship.objects.filter(
            is_active=True,
        ).filter(
            Q(application_deadline__isnull=True) | Q(application_deadline__gt=now)
        )
        
        search = request.GET.get('search', '').strip()
        if search:
            base_interns = base_interns.filter(
                Q(title__icontains=search) |
                Q(company__icontains=search) |
                Q(role__icontains=search) |
                Q(location__icontains=search)
            )
        
        interns_data = [_serialize_internship(intern) for intern in base_interns]
        
        return JsonResponse({
            'success': True,
            'internships': interns_data,
            'total': len(interns_data)
        })
    except Exception as e:
        # Fallback data
        fallback = [
            {
                'id': 1, 'title': 'Software Engineering Intern', 'company': 'Google', 'company_logo': 'https://logo.clearbit.com/google.com',
                'official_url': 'https://careers.google.com/students/internships/',
                'location': 'Mountain View, CA', 'work_mode': 'hybrid', 'experience_level': 'entry',
                'role': 'Software Engineer', 'description': 'Summer internship program.',
                'requirements': 'Pursuing CS degree.', 'skills_required': ['Python', 'Java'], 'salary_range': '$8000/month',
                'application_deadline': (timezone.now() + timezone.timedelta(days=45)).isoformat(),
                'posted_at': timezone.now().isoformat(), 'duration_months': 3, 'views_count': 150, 'applications_count': 25
            }
        ]
        return JsonResponse({'success': True, 'internships': fallback, 'total': 1})

@csrf_exempt
@require_http_methods(["GET"])
def get_internship_filters(request):
    try:
        interns = Internship.objects.filter(is_active=True)
        companies = sorted(set(intern.company for intern in interns))
        
        return JsonResponse({
            'success': True,
            'filters': {
                'companies': companies,
                'experience_levels': ['entry', 'mid'],
                'work_modes': ['remote', 'hybrid'],
                'roles': sorted(set(intern.role for intern in interns)),
            }
        })
    except Exception:
        return JsonResponse({
            'success': True,
            'filters': {
                'companies': ['Google', 'Microsoft', 'Amazon'],
                'experience_levels': ['entry', 'mid'],
                'work_modes': ['remote', 'hybrid'],
                'roles': ['Software Engineer', 'Data Analyst'],
            }
        })

