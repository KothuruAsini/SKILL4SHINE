from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.utils import timezone
from django.db.models import Q
from .models import Certificate


def _get_fallback_certifications(now):
    return [
        {
            'id': 1,
            'title': 'Google Data Analytics Professional Certificate',
            'provider': 'Coursera',
            'official_url': 'https://www.coursera.org/professional-certificates/google-data-analytics',
            'description': 'Professional data analytics track by Google on Coursera.',
            'difficulty': 'entry',
            'skills_gained': ['Data Analytics', 'SQL', 'Spreadsheets'],
            'duration_weeks': 6,
            'price_usd': '49.00',
            'application_deadline': (now + timezone.timedelta(days=120)).isoformat(),
            'posted_at': now.isoformat(),
            'is_active': True,
        },
        {
            'id': 2,
            'title': 'AWS Certified Solutions Architect Associate',
            'provider': 'AWS',
            'official_url': 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
            'description': 'Core AWS architecture certification for cloud engineers.',
            'difficulty': 'mid',
            'skills_gained': ['AWS', 'Cloud Architecture', 'Security'],
            'duration_weeks': 10,
            'price_usd': '150.00',
            'application_deadline': (now + timezone.timedelta(days=150)).isoformat(),
            'posted_at': now.isoformat(),
            'is_active': True,
        },
        {
            'id': 3,
            'title': 'Microsoft Azure Fundamentals (AZ-900)',
            'provider': 'Microsoft',
            'official_url': 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
            'description': 'Introductory Azure cloud certification.',
            'difficulty': 'entry',
            'skills_gained': ['Azure', 'Cloud Basics'],
            'duration_weeks': 4,
            'price_usd': '99.00',
            'application_deadline': (now + timezone.timedelta(days=90)).isoformat(),
            'posted_at': now.isoformat(),
            'is_active': True,
        },
    ]

def _serialize_certification(cert):
    return {
        'id': cert.id,
        'title': cert.title,
        'provider': cert.provider,
        'official_url': cert.official_url,
        'description': cert.description,
        'difficulty': cert.difficulty,
        'skills_gained': cert.skills_gained,
        'duration_weeks': cert.duration_weeks,
        'price_usd': str(cert.price_usd),
        'application_deadline': cert.application_deadline.isoformat() if cert.application_deadline else None,
        'posted_at': cert.posted_at.isoformat(),
        'is_active': cert.is_active,
    }

def get_certifications(request):
    now = timezone.now()
    try:
        search = request.GET.get('search', '').strip().lower()
        provider = request.GET.get('company', '').strip() or request.GET.get('provider', '').strip()
        difficulty = request.GET.get('experience_level', '').strip() or request.GET.get('difficulty', '').strip()

        # Filter active + not expired
        certs = Certificate.objects.filter(
            is_active=True,
        ).filter(
            Q(application_deadline__isnull=True) | Q(application_deadline__gt=now)
        )
        
        # Apply search if provided
        if search:
            certs = certs.filter(
                Q(title__icontains=search) |
                Q(provider__icontains=search) |
                Q(description__icontains=search)
            )

        if provider:
            certs = certs.filter(provider__icontains=provider)

        if difficulty:
            certs = certs.filter(difficulty__iexact=difficulty)
        
        certs_data = [_serialize_certification(cert) for cert in certs]

        if not certs_data:
            fallback = _get_fallback_certifications(now)

            if search:
                fallback = [
                    cert for cert in fallback
                    if search in cert['title'].lower()
                    or search in cert['provider'].lower()
                    or search in cert['description'].lower()
                ]

            if provider:
                provider_l = provider.lower()
                fallback = [cert for cert in fallback if provider_l in cert['provider'].lower()]

            if difficulty:
                difficulty_l = difficulty.lower()
                fallback = [cert for cert in fallback if cert['difficulty'].lower() == difficulty_l]

            certs_data = fallback
        
        return JsonResponse({
            'success': True,
            'certifications': certs_data,
            'total': len(certs_data)
        })
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_certification_filters(request):
    try:
        active_certs = Certificate.objects.filter(is_active=True)
        providers = sorted(set(cert.provider for cert in active_certs))
        difficulties = ['entry', 'mid', 'senior', 'lead']
        
        return JsonResponse({
            'success': True,
            'filters': {
                'providers': providers,
                'difficulties': difficulties,
            }
        })
    except Exception as e:
        return JsonResponse({
            'success': True,
            'filters': {
                'providers': ['Coursera', 'Udemy', 'Google', 'AWS', 'Microsoft'],
                'difficulties': ['entry', 'mid', 'senior', 'lead'],
            }
        })

