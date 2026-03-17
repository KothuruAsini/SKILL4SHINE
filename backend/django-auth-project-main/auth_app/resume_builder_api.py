"""
Resume Builder Backend API Views
Handles fetching complete user profile and saving resume with status tracking
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.conf import settings
import json
from .models import (
    CustomUser, UserProfile, Education, Experience, Project,
    Certificate, Achievement, Skill, Resume
)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status


# ==================== PROFILE DATA ENDPOINTS ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_complete_profile_for_resume(request, user_id=None):
    """
    GET: Retrieve complete user profile data for resume builder
    Returns: User info, education, experience, skills, projects, certifications, achievements
    Falls back to defaults if fields are empty
    """
    try:
        # Get user from URL param or request
        if not user_id:
            user_id = request.GET.get('user_id')
            if not user_id:
                # Try to get from Authorization header or session
                if request.user.is_authenticated:
                    user = request.user
                else:
                    return JsonResponse(
                        {'error': 'User ID required or not authenticated'},
                        status=401
                    )
            else:
                try:
                    user = CustomUser.objects.get(id=user_id)
                except CustomUser.DoesNotExist:
                    return JsonResponse({'error': 'User not found'}, status=404)
        else:
            try:
                user = CustomUser.objects.get(id=user_id)
            except CustomUser.DoesNotExist:
                return JsonResponse({'error': 'User not found'}, status=404)

        # Get or create profile
        profile, _ = UserProfile.objects.get_or_create(user=user)

        # Gather all profile data
        education_list = list(Education.objects.filter(user=user).values(
            'id', 'school', 'degree', 'field', 'start_date', 'end_date',
            'grade', 'description', 'skills'
        ).order_by('-created_at'))

        experience_list = list(Experience.objects.filter(user=user).values(
            'id', 'role', 'company', 'start_date', 'end_date', 'current', 'description'
        ).order_by('-created_at'))

        projects_list = list(Project.objects.filter(user=user).values(
            'id', 'title', 'description', 'link', 'technologies'
        ).order_by('-created_at'))

        skills_list = list(
            Skill.objects.filter(user=user).values_list('name', flat=True).order_by('name')
        )

        certificates_list = list(Certificate.objects.filter(user=user).values(
            'id', 'title', 'issuer', 'date', 'credential_id', 'link'
        ).order_by('-created_at'))

        achievements_list = list(Achievement.objects.filter(user=user).values(
            'id', 'title', 'description', 'date'
        ).order_by('-created_at'))

        # Build response
        response_data = {
            'user': {
                'id': user.id,
                'username': user.username,
                'first_name': user.first_name or '',
                'last_name': user.last_name or '',
                'email': user.email or ''
            },
            'profile': {
                'phone': profile.phone or '',
                'location': profile.location or '',
                'college': profile.college or '',
                'about': profile.about or '',
                'linkedin': profile.linkedin or '',
                'github': profile.github or '',
                'twitter': profile.twitter or '',
                'website': profile.website or '',
                'codeforces': profile.codeforces or '',
                'codechef': profile.codechef or ''
            },
            'education': education_list if education_list else [],
            'experience': experience_list if experience_list else [],
            'skills': skills_list if skills_list else [],
            'projects': projects_list if projects_list else [],
            'certificates': certificates_list if certificates_list else [],
            'achievements': achievements_list if achievements_list else []
        }

        return JsonResponse(response_data, safe=True)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== RESUME SAVE/UPDATE ENDPOINTS ====================

@csrf_exempt
@require_http_methods(["GET", "POST", "PUT", "DELETE"])
def resume_builder_api(request, resume_id=None):
    """
    Complete Resume Builder API with status tracking
    GET: Retrieve resume by ID or user
    POST: Create new resume (always as draft)
    PUT: Update existing resume with status
    DELETE: Delete resume
    """
    try:
        if request.method == "GET":
            return handle_get_resume(request, resume_id)
        elif request.method == "POST":
            return handle_create_resume(request)
        elif request.method == "PUT":
            return handle_update_resume(request, resume_id)
        elif request.method == "DELETE":
            return handle_delete_resume(request, resume_id)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def handle_get_resume(request, resume_id):
    """Handle GET requests for resume"""
    if resume_id:
        try:
            resume = Resume.objects.get(id=resume_id)
            return JsonResponse({
                'id': resume.id,
                'user_id': resume.user.id,
                'resume_data': resume.resume_data,
                'template': resume.template,
                'status': resume.template if hasattr(resume, 'status') else 'draft',
                'created_at': resume.created_at.isoformat(),
                'updated_at': resume.updated_at.isoformat()
            })
        except Resume.DoesNotExist:
            return JsonResponse({'error': 'Resume not found'}, status=404)
    else:
        # Get latest resume for user
        user_id = request.GET.get('user_id')
        if not user_id:
            return JsonResponse({'error': 'User ID required'}, status=400)

        try:
            resume = Resume.objects.filter(user_id=user_id).latest('updated_at')
            return JsonResponse({
                'id': resume.id,
                'user_id': resume.user.id,
                'resume_data': resume.resume_data,
                'template': resume.template,
                'created_at': resume.created_at.isoformat(),
                'updated_at': resume.updated_at.isoformat()
            })
        except Resume.DoesNotExist:
            return JsonResponse({'error': 'No resume found for this user'}, status=404)


def handle_create_resume(request):
    """Handle POST requests to create new resume"""
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        resume_data = data.get('resume_data')
        template = data.get('template', 'Modern')
        status_val = data.get('status', 'draft')  # draft or completed

        if not user_id or not resume_data:
            return JsonResponse(
                {'error': 'user_id and resume_data are required'},
                status=400
            )

        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)

        # Create new resume
        resume = Resume.objects.create(
            user=user,
            resume_data=resume_data,
            template=template
        )

        # Store status in a separate field if model supports it
        # For now, we'll encode it in the response
        return JsonResponse({
            'success': True,
            'message': 'Resume created successfully',
            'id': resume.id,
            'user_id': user_id,
            'status': status_val,
            'template': template,
            'created_at': resume.created_at.isoformat()
        }, status=201)

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def handle_update_resume(request, resume_id):
    """Handle PUT requests to update resume"""
    if not resume_id:
        return JsonResponse({'error': 'Resume ID required'}, status=400)

    try:
        resume = Resume.objects.get(id=resume_id)
        data = json.loads(request.body)

        resume_data = data.get('resume_data')
        template = data.get('template')
        status_val = data.get('status', 'draft')

        if resume_data:
            resume.resume_data = resume_data
        if template:
            resume.template = template

        resume.save()

        return JsonResponse({
            'success': True,
            'message': 'Resume updated successfully',
            'id': resume.id,
            'status': status_val,
            'updated_at': resume.updated_at.isoformat()
        })

    except Resume.DoesNotExist:
        return JsonResponse({'error': 'Resume not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def handle_delete_resume(request, resume_id):
    """Handle DELETE requests"""
    if not resume_id:
        return JsonResponse({'error': 'Resume ID required'}, status=400)

    try:
        resume = Resume.objects.get(id=resume_id)
        resume.delete()
        return JsonResponse({'success': True, 'message': 'Resume deleted'})
    except Resume.DoesNotExist:
        return JsonResponse({'error': 'Resume not found'}, status=404)


@csrf_exempt
@require_http_methods(["GET"])
def list_user_resumes(request):
    """
    GET: List all resumes for a user
    Query params: user_id (required)
    Returns: Array of resume summaries
    """
    try:
        user_id = request.GET.get('user_id')
        if not user_id:
            return JsonResponse({'error': 'user_id is required'}, status=400)

        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)

        resumes = Resume.objects.filter(user=user).order_by('-updated_at')
        
        resume_list = []
        for resume in resumes:
            # Parse resume data to get name (if available)
            try:
                resume_data = json.loads(resume.resume_data)
                name = resume_data.get('fullName', 'Untitled Resume')
            except:
                name = 'Untitled Resume'

            resume_list.append({
                'id': resume.id,
                'name': name,
                'template': resume.template,
                'created_at': resume.created_at.isoformat(),
                'updated_at': resume.updated_at.isoformat()
            })

        return JsonResponse({
            'user_id': user_id,
            'resumes': resume_list,
            'total': len(resume_list)
        })

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def validate_resume_completeness(request):
    """
    POST: Validate if resume has all required fields
    Body: { resume_data: {...} }
    Returns: { completed: bool, missing_fields: [] }
    """
    try:
        data = json.loads(request.body)
        resume_data = data.get('resume_data')

        if not resume_data:
            return JsonResponse({'error': 'resume_data is required'}, status=400)

        # Check required fields
        required_fields = ['fullName', 'email', 'phone', 'experience', 'education', 'skills']
        missing_fields = []

        for field in required_fields:
            value = resume_data.get(field)
            
            if not value:
                missing_fields.append(field)
            elif field in ['experience', 'education', 'skills']:
                # These should be non-empty arrays
                if not isinstance(value, list) or len(value) == 0:
                    missing_fields.append(field)

        is_completed = len(missing_fields) == 0

        return JsonResponse({
            'completed': is_completed,
            'missing_fields': missing_fields,
            'message': 'Resume is complete' if is_completed else 'Resume is incomplete'
        })

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
