"""
API endpoints for job listings and applications
"""
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from django.utils.crypto import get_random_string
from .models import Job, JobApplication
import json
from datetime import datetime, timedelta

User = get_user_model()


def _resolve_user_identity(username=None, user_id=None, email=None):
    """Resolve a user by username OR user_id OR email."""
    query = Q()

    if username:
        query |= Q(username=username) | Q(username__iexact=username)

    if user_id:
        try:
            query |= Q(id=int(user_id))
        except (TypeError, ValueError):
            pass

    if email:
        query |= Q(email=email) | Q(email__iexact=email)

    if not query:
        return None

    return User.objects.filter(query).first()


def _resolve_user_from_request(request, username=None, user_id=None, email=None):
    """Resolve user from explicit identity, request.user session, or auth token header."""
    user = _resolve_user_identity(username=username, user_id=user_id, email=email)
    if user:
        return user

    request_user = getattr(request, 'user', None)
    if request_user and getattr(request_user, 'is_authenticated', False):
        return request_user

    auth_header = request.headers.get('Authorization', '')
    if auth_header:
        token_key = ''
        parts = auth_header.strip().split()
        if len(parts) == 2 and parts[0].lower() in ('token', 'bearer'):
            token_key = parts[1]
        elif len(parts) == 1:
            token_key = parts[0]

        if token_key:
            try:
                from rest_framework.authtoken.models import Token
                token = Token.objects.select_related('user').get(key=token_key)
                return token.user
            except Exception:
                return None

    return None


def _resolve_or_create_user_for_apply(request, username=None, user_id=None, email=None):
    """Resolve a user for apply flow and create a minimal account from email if needed."""
    user = _resolve_user_from_request(request, username=username, user_id=user_id, email=email)
    if user:
        return user

    normalized_email = (email or '').strip().lower()
    base_username = (username or (normalized_email.split('@')[0] if normalized_email else '') or 'user').strip() or 'user'

    # If email is missing, create a deterministic placeholder from username.
    if not normalized_email:
        normalized_email = f"{base_username.lower()}@local.invalid"
    candidate = base_username
    suffix = 1
    while User.objects.filter(username=candidate).exists():
        candidate = f"{base_username}_{suffix}"
        suffix += 1

    email_candidate = normalized_email
    email_suffix = 1
    while User.objects.filter(email__iexact=email_candidate).exists() and not User.objects.filter(email__iexact=email_candidate, username__iexact=base_username).exists():
        local_part, _, domain_part = normalized_email.partition('@')
        domain_part = domain_part or 'local.invalid'
        email_candidate = f"{local_part}+{email_suffix}@{domain_part}"
        email_suffix += 1

    try:
        user = User.objects.create_user(
            username=candidate,
            email=email_candidate,
            password=get_random_string(32),
            role='student'
        )
    except Exception:
        user = User.objects.filter(email__iexact=normalized_email).first()

    return user

EXPERIENCE_LEVEL_CHOICES = [
    ('entry', 'Entry Level (0-2 years)'),
    ('mid', 'Mid Level (2-5 years)'),
    ('senior', 'Senior Level (5-10 years)'),
    ('lead', 'Lead/Principal (10+ years)'),
]

WORK_MODE_CHOICES = [
    ('remote', 'Remote'),
    ('onsite', 'On-site'),
    ('hybrid', 'Hybrid'),
]

JOB_TYPE_CHOICES = [
    ('full_time', 'Full Time'),
    ('part_time', 'Part Time'),
    ('contract', 'Contract'),
    ('internship', 'Internship'),
]


def _normalize_enum_value(value):
    """Normalize enum-like values for tolerant comparisons."""
    if value is None:
        return ''
    return str(value).strip().lower().replace('-', '_').replace(' ', '_')


def _value_contains(haystack, needle):
    return needle.lower() in str(haystack or '').lower()


def _split_csv_values(raw_values):
    values = []
    for raw in raw_values:
        if raw is None:
            continue
        for part in str(raw).split(','):
            cleaned = part.strip()
            if cleaned:
                values.append(cleaned)
    return values


def _to_choice_values(raw_values, choices):
    lookup = {}
    for key, label in choices:
        lookup[_normalize_enum_value(key)] = key
        lookup[_normalize_enum_value(label)] = key

    resolved = []
    for value in raw_values:
        normalized = _normalize_enum_value(value)
        if normalized in lookup:
            resolved.append(lookup[normalized])

    # Deduplicate while preserving order
    return list(dict.fromkeys(resolved))


def _serialize_job(job):
    return {
        'id': job.id,
        'title': job.title,
        'company': job.company,
        'company_logo': job.company_logo,
        'official_url': job.official_url,
        'location': job.location,
        'work_mode': job.work_mode,
        'job_type': job.job_type,
        'experience_level': job.experience_level,
        'role': job.role,
        'description': job.description,
        'requirements': job.requirements,
        'skills_required': job.skills_required,
        'salary_range': job.salary_range,
        'application_deadline': job.application_deadline.isoformat() if job.application_deadline else None,
        'posted_at': job.posted_at.isoformat(),
        'views_count': job.views_count,
        'applications_count': job.applications_count,
    }


def _parse_deadline(value):
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace('Z', '+00:00'))
        if timezone.is_naive(parsed):
            parsed = timezone.make_aware(parsed, timezone.get_current_timezone())
        return parsed
    except Exception:
        return None


def _resolve_or_create_job(job_id):
    """Resolve a database job by id, or materialize one from fallback jobs."""
    try:
        return Job.objects.get(id=job_id, is_active=True)
    except Job.DoesNotExist:
        fallback_job = next((
            job for job in _get_fallback_jobs()
            if str(job.get('id')) == str(job_id)
        ), None)

        if not fallback_job:
            return None

        normalized_work_mode = _normalize_enum_value(fallback_job.get('work_mode'))
        normalized_job_type = _normalize_enum_value(fallback_job.get('job_type'))
        normalized_experience = _normalize_enum_value(fallback_job.get('experience_level'))

        work_mode_map = {'remote': 'remote', 'onsite': 'onsite', 'hybrid': 'hybrid'}
        job_type_map = {
            'full_time': 'full_time',
            'part_time': 'part_time',
            'contract': 'contract',
            'internship': 'internship',
        }
        experience_map = {'entry': 'entry', 'mid': 'mid', 'senior': 'senior', 'lead': 'lead'}

        defaults = {
            'company_logo': fallback_job.get('company_logo', ''),
            'official_url': fallback_job.get('official_url', ''),
            'description': fallback_job.get('description') or fallback_job.get('requirements') or 'No description provided.',
            'requirements': fallback_job.get('requirements') or fallback_job.get('description') or 'No specific requirements listed.',
            'skills_required': fallback_job.get('skills_required') if isinstance(fallback_job.get('skills_required'), list) else [],
            'salary_range': fallback_job.get('salary_range') or '',
            'work_mode': work_mode_map.get(normalized_work_mode, 'onsite'),
            'job_type': job_type_map.get(normalized_job_type, 'full_time'),
            'experience_level': experience_map.get(normalized_experience, 'entry'),
            'application_deadline': _parse_deadline(fallback_job.get('application_deadline')),
            'is_active': True,
        }

        job, _ = Job.objects.get_or_create(
            title=fallback_job.get('title') or 'Untitled Role',
            company=fallback_job.get('company') or 'Unknown Company',
            location=fallback_job.get('location') or 'Remote',
            role=fallback_job.get('role') or (fallback_job.get('title') or 'General Role'),
            defaults=defaults,
        )
        return job


def _filter_fallback_jobs(
    jobs_data,
    roles,
    experience_levels,
    work_modes,
    job_types,
    companies,
    locations,
    search,
):
    roles = [value.strip().lower() for value in roles if value.strip()]
    experience_levels = {_normalize_enum_value(value) for value in experience_levels if value.strip()}
    work_modes = {_normalize_enum_value(value) for value in work_modes if value.strip()}
    job_types = {_normalize_enum_value(value) for value in job_types if value.strip()}
    companies = [value.strip().lower() for value in companies if value.strip()]
    locations = [value.strip().lower() for value in locations if value.strip()]
    search = search.strip().lower()

    filtered = []
    for job in jobs_data:
        if roles and not any(_value_contains(job.get('role'), role) for role in roles):
            continue
        if experience_levels and _normalize_enum_value(job.get('experience_level')) not in experience_levels:
            continue
        if work_modes and _normalize_enum_value(job.get('work_mode')) not in work_modes:
            continue
        if job_types and _normalize_enum_value(job.get('job_type')) not in job_types:
            continue
        if companies and not any(_value_contains(job.get('company'), company) for company in companies):
            continue
        if locations and not any(_value_contains(job.get('location'), location) for location in locations):
            continue

        if search:
            search_haystack = ' '.join([
                str(job.get('title', '')),
                str(job.get('company', '')),
                str(job.get('description', '')),
                str(job.get('role', '')),
                str(job.get('location', '')),
            ]).lower()
            if search not in search_haystack:
                continue

        filtered.append(job)

    return filtered


def _extract_filter_options_from_fallback(jobs_data):
    roles = sorted({job.get('role') for job in jobs_data if job.get('role')})
    companies = sorted({job.get('company') for job in jobs_data if job.get('company')})

    return {
        'roles': roles,
        'experience_levels': ['entry', 'mid', 'senior', 'lead'],
        'work_modes': ['remote', 'onsite', 'hybrid'],
        'job_types': ['full_time', 'part_time', 'contract', 'internship'],
        'companies': companies,
    }


@csrf_exempt
@require_http_methods(["GET"])
def get_jobs(request):
    """
    Get list of jobs with optional filters
    Query params: role, experience_level, work_mode, job_type, company, location, search
    """
    try:
        # Get filter parameters (supports repeated and comma-separated values)
        roles = _split_csv_values(request.GET.getlist('role'))
        experience_levels = _to_choice_values(
            _split_csv_values(request.GET.getlist('experience_level')),
            EXPERIENCE_LEVEL_CHOICES,
        )
        work_modes = _to_choice_values(
            _split_csv_values(request.GET.getlist('work_mode')),
            WORK_MODE_CHOICES,
        )
        job_types = _to_choice_values(
            _split_csv_values(request.GET.getlist('job_type')),
            JOB_TYPE_CHOICES,
        )
        companies = _split_csv_values(request.GET.getlist('company'))
        locations = _split_csv_values(request.GET.getlist('location'))
        search = request.GET.get('search', '')

        # Get all fallback jobs (always available)
        all_fallback_jobs = _get_fallback_jobs()
        
        # Try to get jobs from database first
        from django.utils import timezone
        now = timezone.now()
        try:
            base_jobs = Job.objects.filter(
                is_active=True,
                application_deadline__gt=now
            )
            
            if base_jobs.exists():
                jobs = base_jobs

                # Apply filters to database jobs
                if roles:
                    role_query = Q()
                    for role in roles:
                        role_query |= Q(role__icontains=role)
                    jobs = jobs.filter(role_query)
                if experience_levels:
                    jobs = jobs.filter(experience_level__in=experience_levels)
                if work_modes:
                    jobs = jobs.filter(work_mode__in=work_modes)
                if job_types:
                    jobs = jobs.filter(job_type__in=job_types)
                if companies:
                    company_query = Q()
                    for company in companies:
                        company_query |= Q(company__icontains=company)
                    jobs = jobs.filter(company_query)
                if locations:
                    location_query = Q()
                    for location in locations:
                        location_query |= Q(location__icontains=location)
                    jobs = jobs.filter(location_query)
                if search:
                    jobs = jobs.filter(
                        Q(title__icontains=search) |
                        Q(company__icontains=search) |
                        Q(description__icontains=search) |
                        Q(role__icontains=search) |
                        Q(location__icontains=search)
                    )

                jobs_data = [_serialize_job(job) for job in jobs]
            else:
                # Use fallback jobs with filters applied
                jobs_data = _filter_fallback_jobs(
                    all_fallback_jobs,
                    roles,
                    experience_levels,
                    work_modes,
                    job_types,
                    companies,
                    locations,
                    search,
                )
        except Exception:
            # If database error, use fallback jobs
            jobs_data = _filter_fallback_jobs(
                all_fallback_jobs,
                roles,
                experience_levels,
                work_modes,
                job_types,
                companies,
                locations,
                search,
            )

        return JsonResponse({
            'success': True,
            'jobs': jobs_data,
            'total': len(jobs_data)
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_job_filters(request):
    """
    Get available filter options for jobs
    Always includes both database jobs and fallback jobs to ensure comprehensive filter options
    """
    try:
        # Get all database jobs
        db_jobs = Job.objects.filter(is_active=True)
        
        # Serialize database jobs if they exist
        db_jobs_data = [_serialize_job(job) for job in db_jobs] if db_jobs.exists() else []
        
        # Get fallback jobs
        fallback_jobs = _get_fallback_jobs()
        
        # Combine both sources for comprehensive filter options
        all_jobs_data = db_jobs_data + fallback_jobs
        
        # Deduplicate by job id
        seen_ids = set()
        combined_jobs = []
        for job in all_jobs_data:
            if job['id'] not in seen_ids:
                seen_ids.add(job['id'])
                combined_jobs.append(job)
        
        # Extract unique values from combined jobs
        roles = sorted({job.get('role') for job in combined_jobs if job.get('role')})
        companies = sorted({job.get('company') for job in combined_jobs if job.get('company')})
        locations = sorted({job.get('location') for job in combined_jobs if job.get('location')})
        
        return JsonResponse({
            'success': True,
            'filters': {
                'roles': roles,
                'experience_levels': ['entry', 'mid', 'senior', 'lead'],
                'work_modes': ['remote', 'onsite', 'hybrid'],
                'job_types': ['full_time', 'part_time', 'contract', 'internship'],
                'companies': companies,
                'locations': locations
            }
        })

    except Exception as e:
        # Return fallback filters on error
        return JsonResponse({
            'success': True,
            'filters': _extract_filter_options_from_fallback(_get_fallback_jobs())
        })


@csrf_exempt
@require_http_methods(["GET"])
def get_statistics(request):
    """
    Get summary statistics for Find Jobs dashboard.
    Query params: username
    """
    try:
        username = request.GET.get('username', '').strip()

        total_positions = Job.objects.filter(is_active=True).count()
        total_companies = Job.objects.filter(is_active=True).values('company').distinct().count()

        user_applications = 0
        if username:
            user_applications = JobApplication.objects.filter(user__username=username).count()

        # Count applications currently in active hiring pipeline.
        active_placements = JobApplication.objects.filter(
            status__in=['pending', 'reviewing', 'shortlisted', 'interview', 'offered']
        ).count()

        return JsonResponse({
            'success': True,
            'statistics': {
                'total_positions': total_positions,
                'total_companies': total_companies,
                'user_applications': user_applications,
                'active_placements': active_placements,
            }
        })
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def apply_to_job(request):
    """
    Apply to a job posting
    """
    try:
        data = json.loads(request.body)
        username = data.get('username')
        user_id = data.get('user_id')
        email = data.get('email')
        job_id = data.get('job_id')
        cover_letter = data.get('cover_letter', '')
        resume_url = data.get('resume_url', '')

        if not job_id:
            return JsonResponse({
                'success': False,
                'error': 'job_id is required'
            }, status=400)

        # Get user
        user = _resolve_or_create_user_for_apply(request, username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)

        # Resolve DB job; if missing, create one from fallback catalog so user can track it.
        job = _resolve_or_create_job(job_id)
        if not job:
            return JsonResponse({
                'success': False,
                'error': 'Job not found or inactive'
            }, status=404)

        # Check if already applied
        if JobApplication.objects.filter(user=user, job=job).exists():
            return JsonResponse({
                'success': False,
                'error': 'You have already applied to this job'
            }, status=400)

        # Create application
        application = JobApplication.objects.create(
            user=user,
            job=job,
            cover_letter=cover_letter,
            resume_url=resume_url,
            status='pending'
        )

        # Increment applications count
        job.applications_count += 1
        job.save()

        return JsonResponse({
            'success': True,
            'message': 'Application submitted successfully',
            'application': {
                'id': application.id,
                'status': application.status,
                'applied_at': application.applied_at.isoformat()
            }
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_my_applications(request):
    """
    Get user's job applications
    """
    try:
        username = request.GET.get('username', '').strip()
        user_id = request.GET.get('user_id', '').strip()
        email = request.GET.get('email', '').strip()
        status = request.GET.get('status', '')  # Filter by status

        if not username and not user_id and not email:
            return JsonResponse({
                'success': False,
                'error': 'username or user_id or email is required'
            }, status=400)

        user = _resolve_user_from_request(request, username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)

        # Get applications
        applications = JobApplication.objects.filter(user=user)
        
        if status:
            applications = applications.filter(status=status)

        # Serialize applications
        applications_data = []
        for app in applications:
            applications_data.append({
                'id': app.id,
                'status': app.status,
                'applied_at': app.applied_at.isoformat(),
                'updated_at': app.updated_at.isoformat(),
                'cover_letter': app.cover_letter,
                'resume_url': app.resume_url,
                'notes': app.notes,
                'job': {
                    'id': app.job.id,
                    'title': app.job.title,
                    'company': app.job.company,
                    'company_logo': app.job.company_logo,
                    'location': app.job.location,
                    'work_mode': app.job.work_mode,
                    'job_type': app.job.job_type,
                    'experience_level': app.job.experience_level,
                    'role': app.job.role,
                    'salary_range': app.job.salary_range,
                    'official_url': app.job.official_url,
                }
            })

        return JsonResponse({
            'success': True,
            'applications': applications_data,
            'total': len(applications_data)
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def withdraw_application(request):
    """
    Withdraw a job application
    """
    try:
        data = json.loads(request.body)
        username = data.get('username')
        user_id = data.get('user_id')
        email = data.get('email')
        application_id = data.get('application_id')

        if not application_id:
            return JsonResponse({
                'success': False,
                'error': 'application_id is required'
            }, status=400)

        user = _resolve_user_from_request(request, username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)

        # Get application
        try:
            application = JobApplication.objects.get(id=application_id, user=user)
        except JobApplication.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'Application not found'
            }, status=404)

        # Update status to withdrawn
        application.status = 'withdrawn'
        application.save()

        return JsonResponse({
            'success': True,
            'message': 'Application withdrawn successfully'
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


def _get_fallback_jobs():
    """
    Return sample job data with 100 companies when database is empty
    Each filter option has multiple jobs available
    """
    today = datetime.now()
    
    # 100 top tech companies
    companies_list = [
        'Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Tesla', 'Uber', 'Shopify', 'Stripe',
        'Adobe', 'Salesforce', 'Oracle', 'IBM', 'Intel', 'Cisco', 'NVIDIA', 'AMD', 'Qualcomm', 'Dell',
        'PayPal', 'Square', 'Coinbase', 'Robinhood', 'Airbnb', 'Lyft', 'Spotify', 'Twitter', 'Snap', 'Pinterest',
        'LinkedIn', 'Dropbox', 'Slack', 'Zoom', 'Atlassian', 'DocuSign', 'Snowflake', 'Databricks', 'MongoDB', 'Elastic',
        'Walmart', 'Target', 'Costco', 'Best Buy', 'Home Depot', 'Lowe', 'Macy', 'Kroger', 'CVS', 'Walgreens',
        'JPMorgan', 'Goldman Sachs', 'Morgan Stanley', 'Bank of America', 'Wells Fargo', 'Citi', 'Barclays', 'Deutsche Bank', 'UBS', 'Credit Suisse',
        'Pfizer', 'Johnson & Johnson', 'Moderna', 'AbbVie', 'Merck', 'Eli Lilly', 'Bristol Myers', 'Gilead', 'Amgen', 'Regeneron',
        'SpaceX', 'Blue Origin', 'Virgin Galactic', 'Rocket Lab', 'Northrop Grumman', 'Lockheed Martin', 'Raytheon', 'Boeing', 'General Dynamics', 'L3Harris',
        'Samsung', 'LG', 'Sony', 'Panasonic', 'Sharp', 'Toshiba', 'Fujitsu', 'NEC', 'Hitachi', 'Mitsubishi'
    ]
    
    roles_list = [
        'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer',
        'Product Manager', 'UI/UX Designer', 'Mobile Developer', 'Software Engineer', 'Machine Learning Engineer',
        'Data Analyst', 'Business Analyst', 'Project Manager', 'QA Engineer', 'Security Engineer',
        'Cloud Engineer', 'Site Reliability Engineer', 'Systems Engineer', 'Network Engineer', 'Database Administrator'
    ]
    
    locations_list = [
        'Mountain View, CA', 'Redmond, WA', 'Seattle, WA', 'Menlo Park, CA', 'Los Gatos, CA',
        'Cupertino, CA', 'San Francisco, CA', 'Austin, TX', 'Ottawa, Canada', 'New York, NY',
        'Boston, MA', 'Chicago, IL', 'Denver, CO', 'Atlanta, GA', 'Miami, FL',
        'Los Angeles, CA', 'San Diego, CA', 'Portland, OR', 'Phoenix, AZ', 'Dallas, TX'
    ]
    
    jobs = []
    job_id = 1
    
    for idx, company in enumerate(companies_list):
        num_jobs = 2 if idx % 3 == 0 else 3
        
        for job_num in range(num_jobs):
            role = roles_list[(idx + job_num) % len(roles_list)]
            experience_level = ['entry', 'mid', 'senior', 'lead'][(idx + job_num) % 4]
            work_mode = ['remote', 'onsite', 'hybrid'][(idx + job_num) % 3]
            job_type = ['full_time', 'part_time', 'contract', 'internship'][(idx + job_num) % 4]
            location = locations_list[(idx + job_num) % len(locations_list)]
            
            title = f"{experience_level.title()} {role}" if job_type != 'internship' else f"{role} Intern"
            
            salary_range = '$5,000 - $8,000/month' if job_type == 'internship' else {
                'entry': '$60,000 - $90,000', 'mid': '$100,000 - $150,000',
                'senior': '$150,000 - $200,000', 'lead': '$200,000 - $300,000'
            }[experience_level]
            
            job = {
                'id': job_id, 'title': title, 'company': company,
                'company_logo': f'https://logo.clearbit.com/{company.lower().replace(" ", "")}.com',
                'official_url': f'https://www.linkedin.com/jobs/search/?keywords={"+".join(role.lower().split())}&location={location.replace(" ", "%20")}',
                'location': location, 'work_mode': work_mode, 'job_type': job_type,
                'experience_level': experience_level, 'role': role,
                'description': f'We are looking for a {role} at {company}.',
                'requirements': f'{experience_level.title()} level experience required.',
                'skills_required': ['Python', 'JavaScript', 'SQL', 'Git', 'AWS'],
                'salary_range': salary_range,
                'application_deadline': (today + timedelta(days=30 + (job_id % 60))).isoformat(),
                'posted_at': (today - timedelta(days=job_id % 30)).isoformat(),
                'views_count': 100 + (job_id * 10) % 500,
                'applications_count': 10 + (job_id * 3) % 100,
            }
            jobs.append(job)
            job_id += 1
    
    return jobs
