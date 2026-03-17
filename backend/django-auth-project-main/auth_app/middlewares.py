
"""
API endpoints for job listings and applications
"""
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import get_user_model
from django.db.models import Q
from .models import Job, JobApplication
import json
from datetime import datetime, timedelta

User = get_user_model()


COMPANY_WEBSITE_MAP = {
    'google': 'https://about.google/',
    'microsoft': 'https://www.microsoft.com/',
    'amazon': 'https://www.amazon.com/',
    'meta': 'https://about.meta.com/',
    'netflix': 'https://www.netflix.com/',
    'apple': 'https://www.apple.com/',
    'uber': 'https://www.uber.com/',
    'tesla': 'https://www.tesla.com/',
    'shopify': 'https://www.shopify.com/',
    'stripe': 'https://stripe.com/',
}


def _resolve_company_website(company_name, company_logo):
    """
    Resolve an official website URL using known company mappings first,
    then fallback to deriving domain from Clearbit logo URLs.
    """
    normalized_name = (company_name or '').strip().lower()
    if normalized_name in COMPANY_WEBSITE_MAP:
        return COMPANY_WEBSITE_MAP[normalized_name]

    logo_url = (company_logo or '').strip()
    clearbit_prefix = 'https://logo.clearbit.com/'
    if logo_url.startswith(clearbit_prefix):
        domain = logo_url.replace(clearbit_prefix, '').strip().rstrip('/')
        if domain:
            return f'https://{domain}/'

    return ''


@csrf_exempt
@require_http_methods(["GET"])
def get_jobs(request):
    """
    Get list of jobs with optional filters
    Query params: role, experience_level, work_mode, job_type, company, search
    """
    try:
        # Get and normalize filter parameters
        filters = {
            'role': request.GET.get('role', '').strip(),
            'experience_level': request.GET.get('experience_level', '').strip(),
            'work_mode': request.GET.get('work_mode', '').strip(),
            'job_type': request.GET.get('job_type', '').strip(),
            'company': request.GET.get('company', '').strip(),
            'search': request.GET.get('search', '').strip(),
        }

        # Base query - only active jobs
        jobs = Job.objects.filter(is_active=True)

        # Apply filters
        if filters['role']:
            jobs = jobs.filter(role__icontains=filters['role'])
        if filters['experience_level']:
            jobs = jobs.filter(experience_level=filters['experience_level'])
        if filters['work_mode']:
            jobs = jobs.filter(work_mode=filters['work_mode'])
        if filters['job_type']:
            jobs = jobs.filter(job_type=filters['job_type'])
        if filters['company']:
            jobs = jobs.filter(company__icontains=filters['company'])
        if filters['search']:
            jobs = jobs.filter(
                Q(title__icontains=filters['search']) |
                Q(company__icontains=filters['search']) |
                Q(description__icontains=filters['search']) |
                Q(role__icontains=filters['search']) |
                Q(location__icontains=filters['search'])
            )

        # If no jobs in database, return fallback sample data
        if not jobs.exists():
            jobs_data = _filter_fallback_jobs(_get_fallback_jobs(), filters)
        else:
            # Serialize jobs
            jobs_data = []
            for job in jobs:
                jobs_data.append({
                    'id': job.id,
                    'title': job.title,
                    'company': job.company,
                    'company_logo': job.company_logo,
                    'website': _resolve_company_website(job.company, job.company_logo),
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
                })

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
    """
    try:
        jobs = Job.objects.filter(is_active=True)
        
        if not jobs.exists():
            # Return default filter options
            return JsonResponse({
                'success': True,
                'filters': {
                    'roles': ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer', 'Product Manager', 'UI/UX Designer', 'Mobile Developer'],
                    'experience_levels': ['entry', 'mid', 'senior', 'lead'],
                    'work_modes': ['remote', 'onsite', 'hybrid'],
                    'job_types': ['full_time', 'part_time', 'contract', 'internship'],
                    'companies': ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Tesla', 'Uber']
                }
            })

        # Extract unique values from database
        roles = list(jobs.values_list('role', flat=True).distinct().order_by('role'))
        companies = list(jobs.values_list('company', flat=True).distinct().order_by('company'))
        
        return JsonResponse({
            'success': True,
            'filters': {
                'roles': roles,
                'experience_levels': ['entry', 'mid', 'senior', 'lead'],
                'work_modes': ['remote', 'onsite', 'hybrid'],
                'job_types': ['full_time', 'part_time', 'contract', 'internship'],
                'companies': companies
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
        job_id = data.get('job_id')
        cover_letter = data.get('cover_letter', '')
        resume_url = data.get('resume_url', '')

        if not username or not job_id:
            return JsonResponse({
                'success': False,
                'error': 'Username and job_id are required'
            }, status=400)

        # Get user
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)

        # Get job
        try:
            job = Job.objects.get(id=job_id, is_active=True)
        except Job.DoesNotExist:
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
        username = request.GET.get('username')
        status = request.GET.get('status', '')  # Filter by status

        if not username:
            return JsonResponse({
                'success': False,
                'error': 'Username is required'
            }, status=400)

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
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
        application_id = data.get('application_id')

        if not username or not application_id:
            return JsonResponse({
                'success': False,
                'error': 'Username and application_id are required'
            }, status=400)

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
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
    Return sample job data when database is empty
    """
    today = datetime.now()
    return [
        {
            'id': 1,
            'title': 'Senior Frontend Developer',
            'company': 'Google',
            'company_logo': 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
            'website': 'https://about.google/',
            'location': 'Mountain View, CA',
            'work_mode': 'hybrid',
            'job_type': 'full_time',
            'experience_level': 'senior',
            'role': 'Frontend Developer',
            'description': 'We are looking for a Senior Frontend Developer to join our team and work on cutting-edge web applications.',
            'requirements': 'Strong experience with React, TypeScript, and modern frontend technologies. 5+ years of experience required.',
            'skills_required': ['React', 'TypeScript', 'JavaScript', 'CSS', 'HTML', 'Redux', 'Webpack'],
            'salary_range': '$150,000 - $200,000',
            'application_deadline': (today + timedelta(days=30)).isoformat(),
            'posted_at': (today - timedelta(days=2)).isoformat(),
            'views_count': 245,
            'applications_count': 18,
        },
        {
            'id': 2,
            'title': 'Backend Engineer',
            'company': 'Microsoft',
            'company_logo': 'https://logo.clearbit.com/microsoft.com',
            'website': 'https://www.microsoft.com/',
            'location': 'Redmond, WA',
            'work_mode': 'remote',
            'job_type': 'full_time',
            'experience_level': 'mid',
            'role': 'Backend Developer',
            'description': 'Join our backend team to build scalable and reliable cloud services.',
            'requirements': 'Experience with Python, Django, REST APIs, and cloud platforms. 3-5 years of experience.',
            'skills_required': ['Python', 'Django', 'REST API', 'Azure', 'SQL', 'Docker'],
            'salary_range': '$120,000 - $160,000',
            'application_deadline': (today + timedelta(days=25)).isoformat(),
            'posted_at': (today - timedelta(days=5)).isoformat(),
            'views_count': 189,
            'applications_count': 32,
        },
        {
            'id': 3,
            'title': 'Full Stack Developer',
            'company': 'Amazon',
            'company_logo': 'https://logo.clearbit.com/amazon.com',
            'website': 'https://www.amazon.com/',
            'location': 'Seattle, WA',
            'work_mode': 'onsite',
            'job_type': 'full_time',
            'experience_level': 'mid',
            'role': 'Full Stack Developer',
            'description': 'Build end-to-end solutions for our e-commerce platform.',
            'requirements': 'Proficiency in both frontend and backend technologies. Experience with AWS is a plus.',
            'skills_required': ['React', 'Node.js', 'AWS', 'MongoDB', 'Express', 'JavaScript'],
            'salary_range': '$130,000 - $170,000',
            'application_deadline': (today + timedelta(days=20)).isoformat(),
            'posted_at': (today - timedelta(days=7)).isoformat(),
            'views_count': 312,
            'applications_count': 45,
        },
        {
            'id': 4,
            'title': 'Data Scientist',
            'company': 'Meta',
            'company_logo': 'https://upload.wikimedia.org/wikipedia/commons/0/05/Meta_Platforms_Inc._logo.svg',
            'website': 'https://about.meta.com/',
            'location': 'Menlo Park, CA',
            'work_mode': 'hybrid',
            'job_type': 'full_time',
            'experience_level': 'senior',
            'role': 'Data Scientist',
            'description': 'Analyze large datasets to drive product decisions and improve user experience.',
            'requirements': 'PhD or Master\'s in Data Science, Statistics, or related field. Strong ML background.',
            'skills_required': ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch', 'SQL', 'Spark'],
            'salary_range': '$160,000 - $220,000',
            'application_deadline': (today + timedelta(days=35)).isoformat(),
            'posted_at': (today - timedelta(days=1)).isoformat(),
            'views_count': 421,
            'applications_count': 67,
        },
        {
            'id': 5,
            'title': 'DevOps Engineer',
            'company': 'Netflix',
            'company_logo': 'https://logo.clearbit.com/netflix.com',
            'website': 'https://www.netflix.com/',
            'location': 'Los Gatos, CA',
            'work_mode': 'remote',
            'job_type': 'full_time',
            'experience_level': 'mid',
            'role': 'DevOps Engineer',
            'description': 'Manage and optimize our cloud infrastructure and deployment pipelines.',
            'requirements': '3+ years of DevOps experience. Strong knowledge of CI/CD, Kubernetes, and AWS.',
            'skills_required': ['Kubernetes', 'Docker', 'AWS', 'CI/CD', 'Terraform', 'Jenkins'],
            'salary_range': '$125,000 - $165,000',
            'application_deadline': (today + timedelta(days=28)).isoformat(),
            'posted_at': (today - timedelta(days=3)).isoformat(),
            'views_count': 298,
            'applications_count': 41,
        },
        {
            'id': 6,
            'title': 'Mobile Developer (iOS)',
            'company': 'Apple',
            'company_logo': 'https://logo.clearbit.com/apple.com',
            'website': 'https://www.apple.com/',
            'location': 'Cupertino, CA',
            'work_mode': 'onsite',
            'job_type': 'full_time',
            'experience_level': 'mid',
            'role': 'Mobile Developer',
            'description': 'Develop innovative iOS applications that delight millions of users.',
            'requirements': 'Strong Swift/SwiftUI skills. 3-5 years of iOS development experience.',
            'skills_required': ['Swift', 'SwiftUI', 'UIKit', 'Xcode', 'iOS SDK', 'Core Data'],
            'salary_range': '$140,000 - $180,000',
            'application_deadline': (today + timedelta(days=22)).isoformat(),
            'posted_at': (today - timedelta(days=4)).isoformat(),
            'views_count': 267,
            'applications_count': 29,
        },
        {
            'id': 7,
            'title': 'Product Manager',
            'company': 'Uber',
            'company_logo': 'https://logo.clearbit.com/uber.com',
            'website': 'https://www.uber.com/',
            'location': 'San Francisco, CA',
            'work_mode': 'hybrid',
            'job_type': 'full_time',
            'experience_level': 'senior',
            'role': 'Product Manager',
            'description': 'Lead product strategy and roadmap for our ride-sharing platform.',
            'requirements': '5+ years of product management experience. Strong analytical and leadership skills.',
            'skills_required': ['Product Strategy', 'Data Analysis', 'Agile', 'Roadmapping', 'Stakeholder Management'],
            'salary_range': '$155,000 - $195,000',
            'application_deadline': (today + timedelta(days=40)).isoformat(),
            'posted_at': (today - timedelta(days=6)).isoformat(),
            'views_count': 334,
            'applications_count': 52,
        },
        {
            'id': 8,
            'title': 'UI/UX Designer',
            'company': 'Tesla',
            'company_logo': 'https://logo.clearbit.com/tesla.com',
            'website': 'https://www.tesla.com/',
            'location': 'Austin, TX',
            'work_mode': 'onsite',
            'job_type': 'full_time',
            'experience_level': 'mid',
            'role': 'UI/UX Designer',
            'description': 'Design intuitive and beautiful interfaces for our vehicle software.',
            'requirements': '3-5 years of UI/UX design experience. Strong portfolio required.',
            'skills_required': ['Figma', 'Sketch', 'Adobe XD', 'Prototyping', 'User Research', 'Design Systems'],
            'salary_range': '$100,000 - $140,000',
            'application_deadline': (today + timedelta(days=32)).isoformat(),
            'posted_at': (today - timedelta(days=8)).isoformat(),
            'views_count': 213,
            'applications_count': 38,
        },
        {
            'id': 9,
            'title': 'Frontend Developer (Entry Level)',
            'company': 'Shopify',
            'company_logo': 'https://logo.clearbit.com/shopify.com',
            'website': 'https://www.shopify.com/',
            'location': 'Ottawa, Canada',
            'work_mode': 'remote',
            'job_type': 'full_time',
            'experience_level': 'entry',
            'role': 'Frontend Developer',
            'description': 'Start your career building e-commerce solutions that power millions of businesses.',
            'requirements': 'Strong fundamentals in HTML, CSS, JavaScript. Recent graduates welcome.',
            'skills_required': ['JavaScript', 'React', 'HTML', 'CSS', 'Git', 'REST API'],
            'salary_range': '$70,000 - $90,000',
            'application_deadline': (today + timedelta(days=45)).isoformat(),
            'posted_at': today.isoformat(),
            'views_count': 156,
            'applications_count': 74,
        },
        {
            'id': 10,
            'title': 'Software Engineering Intern',
            'company': 'Stripe',
            'company_logo': 'https://logo.clearbit.com/stripe.com',
            'website': 'https://stripe.com/',
            'location': 'San Francisco, CA',
            'work_mode': 'hybrid',
            'job_type': 'internship',
            'experience_level': 'entry',
            'role': 'Full Stack Developer',
            'description': '12-week summer internship working on payment infrastructure.',
            'requirements': 'Currently pursuing CS degree. Strong coding fundamentals.',
            'skills_required': ['Python', 'JavaScript', 'SQL', 'Git', 'Algorithms', 'Data Structures'],
            'salary_range': '$7,000/month',
            'application_deadline': (today + timedelta(days=60)).isoformat(),
            'posted_at': (today - timedelta(days=1)).isoformat(),
            'views_count': 589,
            'applications_count': 143,
        }
    ]


def _filter_fallback_jobs(jobs, filters):
    """
    Apply the same filtering rules used by queryset filtering to fallback job data.
    """
    def contains(field_value, query):
        return query.lower() in str(field_value or '').lower()

    filtered_jobs = jobs

    role = filters.get('role', '')
    if role:
        filtered_jobs = [job for job in filtered_jobs if contains(job.get('role'), role)]

    experience_level = filters.get('experience_level', '')
    if experience_level:
        filtered_jobs = [job for job in filtered_jobs if (job.get('experience_level') or '') == experience_level]

    work_mode = filters.get('work_mode', '')
    if work_mode:
        filtered_jobs = [job for job in filtered_jobs if (job.get('work_mode') or '') == work_mode]

    job_type = filters.get('job_type', '')
    if job_type:
        filtered_jobs = [job for job in filtered_jobs if (job.get('job_type') or '') == job_type]

    company = filters.get('company', '')
    if company:
        filtered_jobs = [job for job in filtered_jobs if contains(job.get('company'), company)]

    search = filters.get('search', '')
    if search:
        filtered_jobs = [
            job for job in filtered_jobs
            if (
                contains(job.get('title'), search)
                or contains(job.get('company'), search)
                or contains(job.get('description'), search)
                or contains(job.get('role'), search)
                or contains(job.get('location'), search)
            )
        ]

    return filtered_jobs


@csrf_exempt
@require_http_methods(["GET"])
def get_statistics(request):
    """
    Get placement statistics dashboard data
    Query params: username (optional)
    """
    try:
        username = request.GET.get('username', '')
        
        # Calculate total positions
        total_jobs = Job.objects.filter(is_active=True).count()
        
        # If no jobs in database, use fallback count
        if total_jobs == 0:
            total_jobs = 10
        
        # Get unique companies
        companies = Job.objects.filter(is_active=True).values_list('company', flat=True).distinct()
        total_companies = len(companies)
        
        # If no companies in database, use fallback count
        if total_companies == 0:
            total_companies = 8
        
        # Get user applications count
        user_applications = 0
        active_placements = 0
        
        if username:
            try:
                user = User.objects.get(username=username)
                user_applications = JobApplication.objects.filter(user=user).count()
                active_placements = JobApplication.objects.filter(
                    user=user,
                    status__in=['interview', 'offered', 'shortlisted']
                ).count()
            except User.DoesNotExist:
                pass
        
        return JsonResponse({
            'success': True,
            'statistics': {
                'total_positions': total_jobs,
                'total_companies': total_companies,
                'user_applications': user_applications,
                'active_placements': active_placements
            }
        })
    
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)