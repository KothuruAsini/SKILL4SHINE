"""
Complete API views for Profile management with all CRUD operations.
Handles avatar, banner, resume uploads, and all profile sections.
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.exceptions import ObjectDoesNotExist
from django.conf import settings
from django.utils import timezone
from PIL import Image
import json
import os
from .models import (
    CustomUser,
    UserProfile,
    Education,
    Experience,
    Project,
    Certificate,
    Achievement,
    Skill,
    Responsibility,
    ResumeFile,
    ProfileAttachment
)


# ==================== HELPER FUNCTIONS ====================
def get_user_from_request(request):
    """
    Extract user from request.
    Supports both query params, POST data, and request body for user identification.
    """
    user_id = None
    username = None
    
    # Try to get from query params
    user_id = request.GET.get('user_id')
    username = request.GET.get('username')
    
    # Try to get from POST data (for FormData/file uploads)
    if not user_id and not username:
        user_id = request.POST.get('user_id')
        username = request.POST.get('username')
    
    # Try to get from request body (for JSON)
    if not user_id and not username and request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
        try:
            if request.body:
                data = json.loads(request.body)
                user_id = data.get('user_id')
                username = data.get('username')
        except:
            pass
    
    # Validate and clean user_id
    if user_id and user_id != 'undefined' and user_id != 'null':
        try:
            user_id = int(user_id)
        except (ValueError, TypeError):
            user_id = None
    else:
        user_id = None
    
    # Try to get user
    try:
        if user_id:
            return CustomUser.objects.get(id=user_id)
        elif username:
            return CustomUser.objects.get(username=username)
    except CustomUser.DoesNotExist:
        pass
    
    return None


# ==================== PROFILE GET/UPDATE ====================
@csrf_exempt
@require_http_methods(["GET", "PUT", "PATCH"])
def get_update_profile(request):
    """
    GET: Retrieve complete user profile with all sections
    PUT/PATCH: Update basic profile information
    """
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        if request.method == 'GET':
            # Get or create profile
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # Get all related data
            education = list(Education.objects.filter(user=user).values(
                'id', 'school', 'degree', 'field', 'start_date', 'end_date', 
                'grade', 'description', 'skills'
            ))
            
            experience = list(Experience.objects.filter(user=user).values(
                'id', 'role', 'company', 'start_date', 'end_date', 'current', 'description'
            ))
            
            projects = list(Project.objects.filter(user=user).values(
                'id', 'title', 'description', 'link', 'technologies'
            ))
            
            certificates = list(Certificate.objects.filter(user=user).values(
                'id', 'title', 'issuer', 'date', 'credential_id', 'link'
            ))
            
            achievements = list(Achievement.objects.filter(user=user).values(
                'id', 'title', 'description', 'date'
            ))
            
            responsibilities = list(Responsibility.objects.filter(user=user).values(
                'id', 'title', 'organization', 'description', 'start_date', 'end_date', 'current'
            ))
            
            skills = list(Skill.objects.filter(user=user).values_list('name', flat=True))
            
            # Get resume info
            resume_data = None
            try:
                resume = ResumeFile.objects.get(user=user)
                resume_data = {
                    'id': resume.id,
                    'filename': resume.original_filename,
                    'size': resume.file_size,
                    'url': request.build_absolute_uri(resume.file.url) if resume.file else None,
                    'uploaded_at': resume.uploaded_at.isoformat()
                }
            except ResumeFile.DoesNotExist:
                pass

            attachments = list(
                ProfileAttachment.objects.filter(user=user, is_deleted=False).values(
                    'id', 'original_filename', 'file_size', 'attachment_type', 'uploaded_at', 'file'
                )
            )

            attachments_data = []
            for att in attachments:
                attachments_data.append({
                    'id': att['id'],
                    'name': att['original_filename'] or 'Attachment',
                    'size': att['file_size'],
                    'type': att['attachment_type'],
                    'url': request.build_absolute_uri(att['file']) if att['file'] else None,
                    'uploaded_at': att['uploaded_at'].isoformat() if att['uploaded_at'] else None,
                })
            
            # Build profile image URLs
            avatar_url = None
            banner_url = None
            
            if profile.profile_image:
                avatar_url = request.build_absolute_uri(profile.profile_image.url)
            
            if profile.banner_image:
                banner_url = request.build_absolute_uri(profile.banner_image.url)
            
            data = {
                'name': user.username,
                'email': user.email,
                'phone': profile.phone or '',
                'location': profile.location or '',
                'college': profile.college or '',
                'about': profile.about or '',
                'avatar': avatar_url,
                'banner': banner_url,
                'rank': profile.rank,
                'totalPoints': profile.total_points,
                'streak': profile.streak,
                'maxStreak': profile.max_streak,
                'socialLinks': {
                    'linkedin': profile.linkedin or '',
                    'github': profile.github or '',
                    'twitter': profile.twitter or '',
                    'instagram': profile.instagram or '',
                    'website': profile.website or '',
                    'leetcode': profile.leetcode or '',
                },
                'education': education,
                'workExperience': experience,
                'projects': projects,
                'certificates': certificates,
                'achievements': achievements,
                'responsibilities': responsibilities,
                'skills': skills,
                'resume': resume_data,
                'attachments': attachments_data,
            }
            
            return JsonResponse(data, status=200)
        
        elif request.method in ['PUT', 'PATCH']:
            data = json.loads(request.body)
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # Update profile fields
            if 'phone' in data:
                profile.phone = data['phone']
            if 'location' in data:
                profile.location = data['location']
            if 'college' in data:
                profile.college = data['college']
            if 'about' in data:
                profile.about = data['about']
            
            profile.save()
            
            return JsonResponse({'message': 'Profile updated successfully'}, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== ATTACHMENTS ====================
@csrf_exempt
@require_http_methods(["GET"])
def list_attachments(request):
    """List user attachments"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    try:
        attachments = ProfileAttachment.objects.filter(user=user, is_deleted=False).order_by('-uploaded_at')
        data = []
        for att in attachments:
            data.append({
                'id': att.id,
                'name': att.original_filename or 'Attachment',
                'size': att.file_size,
                'type': att.attachment_type,
                'url': request.build_absolute_uri(att.file.url) if att.file else None,
                'uploaded_at': att.uploaded_at.isoformat() if att.uploaded_at else None,
            })

        return JsonResponse({'attachments': data}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def upload_attachment(request):
    """Upload a profile attachment"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    try:
        if 'file' not in request.FILES:
            return JsonResponse({'error': 'No file provided'}, status=400)

        file = request.FILES['file']
        attachment_type = request.POST.get('attachment_type', 'general')

        attachment = ProfileAttachment.objects.create(
            user=user,
            file=file,
            original_filename=file.name,
            file_size=file.size,
            attachment_type=attachment_type,
        )

        return JsonResponse({
            'id': attachment.id,
            'name': attachment.original_filename or 'Attachment',
            'size': attachment.file_size,
            'type': attachment.attachment_type,
            'url': request.build_absolute_uri(attachment.file.url) if attachment.file else None,
            'uploaded_at': attachment.uploaded_at.isoformat() if attachment.uploaded_at else None,
        }, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_attachment(request, attachment_id):
    """Permanently delete a profile attachment"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    try:
        attachment = ProfileAttachment.objects.get(id=attachment_id, user=user, is_deleted=False)
        
        # Delete the actual file from storage
        if attachment.file:
            try:
                attachment.file.delete(save=False)
            except Exception as file_error:
                print(f"Error deleting file: {file_error}")
        
        # Permanently delete the database record
        attachment.delete()

        return JsonResponse({'message': 'Attachment permanently deleted'}, status=200)
    except ProfileAttachment.DoesNotExist:
        return JsonResponse({'error': 'Attachment not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== AVATAR UPLOAD ====================
@csrf_exempt
@require_http_methods(["POST"])
def upload_avatar(request):
    """Upload and update user avatar/profile picture"""
    # Debug logging
    print(f"POST data: {request.POST}")
    print(f"GET data: {request.GET}")
    print(f"FILES: {request.FILES.keys()}")
    
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required', 'debug': {
            'user_id': request.POST.get('user_id'),
            'username': request.POST.get('username')
        }}, status=401)
    
    try:
        if 'file' not in request.FILES:
            return JsonResponse({'error': 'No file provided'}, status=400)
        
        file = request.FILES['file']
        
        # Validate file type
        valid_extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
        file_ext = file.name.split('.')[-1].lower()
        
        if file_ext not in valid_extensions:
            return JsonResponse({
                'error': f'Invalid file type. Allowed: {", ".join(valid_extensions)}'
            }, status=400)
        
        # Validate file size (5MB limit)
        max_size = 5 * 1024 * 1024
        if file.size > max_size:
            return JsonResponse({'error': 'File size exceeds 5MB limit'}, status=400)
        
        # Validate image dimensions
        try:
            img = Image.open(file)
            width, height = img.size
            
            if width < 200 or height < 200:
                return JsonResponse({'error': 'Image must be at least 200x200 pixels'}, status=400)
            
            if width > 2048 or height > 2048:
                return JsonResponse({'error': 'Image must not exceed 2048x2048 pixels'}, status=400)
        except Exception:
            return JsonResponse({'error': 'Invalid image file'}, status=400)
        
        # Get or create profile
        profile, created = UserProfile.objects.get_or_create(user=user)
        
        # Delete old avatar if exists
        if profile.profile_image:
            old_file = profile.profile_image.path
            if os.path.exists(old_file):
                os.remove(old_file)
        
        # Save new avatar
        profile.profile_image = file
        profile.save()
        
        # Build the correct URL
        if profile.profile_image:
            image_url = profile.profile_image.url
            if not image_url.startswith(('http://', 'https://')):
                image_url = request.build_absolute_uri(image_url)
        else:
            image_url = None
        
        return JsonResponse({
            'message': 'Avatar uploaded successfully',
            'url': image_url,
            'filename': file.name
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== BANNER UPLOAD ====================
@csrf_exempt
@require_http_methods(["POST"])
def upload_banner(request):
    """Upload and update user banner image"""
    # Debug logging
    print(f"POST data: {request.POST}")
    print(f"GET data: {request.GET}")
    print(f"FILES: {request.FILES.keys()}")
    
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required', 'debug': {
            'user_id': request.POST.get('user_id'),
            'username': request.POST.get('username')
        }}, status=401)
    
    try:
        if 'file' not in request.FILES:
            return JsonResponse({'error': 'No file provided'}, status=400)
        
        file = request.FILES['file']
        
        # Validate file type
        valid_extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
        file_ext = file.name.split('.')[-1].lower()
        
        if file_ext not in valid_extensions:
            return JsonResponse({
                'error': f'Invalid file type. Allowed: {", ".join(valid_extensions)}'
            }, status=400)
        
        # Validate file size (5MB limit)
        max_size = 5 * 1024 * 1024
        if file.size > max_size:
            return JsonResponse({'error': 'File size exceeds 5MB limit'}, status=400)
        
        # Validate image dimensions
        try:
            img = Image.open(file)
            width, height = img.size
            
            if width < 800 or height < 200:
                return JsonResponse({'error': 'Banner must be at least 800x200 pixels'}, status=400)
            
            if width > 4096 or height > 2048:
                return JsonResponse({'error': 'Banner must not exceed 4096x2048 pixels'}, status=400)
        except Exception:
            return JsonResponse({'error': 'Invalid image file'}, status=400)
        
        # Get or create profile
        profile, created = UserProfile.objects.get_or_create(user=user)
        
        # Delete old banner if exists
        if profile.banner_image:
            old_file = profile.banner_image.path
            if os.path.exists(old_file):
                os.remove(old_file)
        
        # Save new banner
        profile.banner_image = file
        profile.save()
        
        # Build the correct URL
        if profile.banner_image:
            image_url = profile.banner_image.url
            if not image_url.startswith(('http://', 'https://')):
                image_url = request.build_absolute_uri(image_url)
        else:
            image_url = None
        
        return JsonResponse({
            'message': 'Banner uploaded successfully',
            'url': image_url,
            'filename': file.name
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== RESUME UPLOAD ====================
@csrf_exempt
@require_http_methods(["POST"])
def upload_resume(request):
    """Upload or replace user resume"""
    # Debug logging
    print(f"POST data: {request.POST}")
    print(f"GET data: {request.GET}")
    print(f"FILES: {request.FILES.keys()}")
    
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required', 'debug': {
            'user_id': request.POST.get('user_id'),
            'username': request.POST.get('username')
        }}, status=401)
    
    try:
        if 'file' not in request.FILES:
            return JsonResponse({'error': 'No file provided'}, status=400)
        
        file = request.FILES['file']
        
        # Validate file type
        valid_extensions = ['pdf', 'doc', 'docx']
        file_ext = file.name.split('.')[-1].lower()
        
        if file_ext not in valid_extensions:
            return JsonResponse({
                'error': f'Invalid file type. Allowed: {", ".join(valid_extensions)}'
            }, status=400)
        
        # Validate file size (10MB limit)
        max_size = 10 * 1024 * 1024
        if file.size > max_size:
            return JsonResponse({'error': 'File size exceeds 10MB limit'}, status=400)
        
        # Get or create resume
        resume, created = ResumeFile.objects.get_or_create(user=user)
        
        # Delete old file if exists
        if resume.file:
            old_file = resume.file.path
            if os.path.exists(old_file):
                os.remove(old_file)
        
        # Save new resume
        resume.file = file
        resume.original_filename = file.name
        resume.file_size = file.size
        resume.save()
        
        return JsonResponse({
            'message': 'Resume uploaded successfully',
            'resume': {
                'id': resume.id,
                'filename': resume.original_filename,
                'size': resume.file_size,
                'url': request.build_absolute_uri(resume.file.url)
            }
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== RESUME DELETE ====================
@csrf_exempt
@require_http_methods(["DELETE"])
def delete_resume(request, resume_id=None):
    """Delete user resume"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        resume = ResumeFile.objects.get(user=user)
        
        # Delete file from storage
        if resume.file:
            file_path = resume.file.path
            if os.path.exists(file_path):
                os.remove(file_path)
        
        resume.delete()
        
        return JsonResponse({'message': 'Resume deleted successfully'}, status=200)
    
    except ResumeFile.DoesNotExist:
        return JsonResponse({'error': 'Resume not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== SOCIAL LINKS UPDATE ====================
@csrf_exempt
@require_http_methods(["PATCH", "PUT"])
def update_social_links(request):
    """Update user social links"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        profile, created = UserProfile.objects.get_or_create(user=user)
        
        # Update social links
        if 'linkedin' in data:
            profile.linkedin = data['linkedin']
        if 'github' in data:
            profile.github = data['github']
        if 'website' in data:
            profile.website = data['website']
        if 'leetcode' in data:
            profile.leetcode = data['leetcode']
        if 'twitter' in data:
            profile.twitter = data['twitter']
        
        profile.save()
        
        return JsonResponse({'message': 'Social links updated successfully'}, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== SKILLS ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_skill(request):
    """Add a new skill"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        skill_name = data.get('name', '').strip()
        
        if not skill_name:
            return JsonResponse({'error': 'Skill name is required'}, status=400)
        
        # Check if skill already exists
        if Skill.objects.filter(user=user, name=skill_name).exists():
            return JsonResponse({'error': 'Skill already exists'}, status=400)
        
        skill = Skill.objects.create(user=user, name=skill_name)
        
        return JsonResponse({
            'message': 'Skill added successfully',
            'skill': skill_name
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST", "DELETE"])
def remove_skill(request):
    """Remove a skill"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        skill_name = data.get('name', '').strip()
        
        if not skill_name:
            return JsonResponse({'error': 'Skill name is required'}, status=400)
        
        skill = Skill.objects.get(user=user, name=skill_name)
        skill.delete()
        
        return JsonResponse({'message': 'Skill removed successfully'}, status=200)
    
    except Skill.DoesNotExist:
        return JsonResponse({'error': 'Skill not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== WORK EXPERIENCE ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_work_experience(request):
    """Add new work experience"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['role', 'company', 'start_date', 'description']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        experience = Experience.objects.create(
            user=user,
            role=data['role'],
            company=data['company'],
            start_date=data['start_date'],
            end_date=data.get('end_date', ''),
            current=data.get('current', False),
            description=data['description']
        )
        
        return JsonResponse({
            'message': 'Work experience added successfully',
            'id': experience.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_work_experience(request, experience_id):
    """Update work experience"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        experience = Experience.objects.get(id=experience_id, user=user)
        data = json.loads(request.body)
        
        if 'role' in data:
            experience.role = data['role']
        if 'company' in data:
            experience.company = data['company']
        if 'start_date' in data:
            experience.start_date = data['start_date']
        if 'end_date' in data:
            experience.end_date = data['end_date']
        if 'current' in data:
            experience.current = data['current']
        if 'description' in data:
            experience.description = data['description']
        
        experience.save()
        
        return JsonResponse({'message': 'Work experience updated successfully'}, status=200)
    
    except Experience.DoesNotExist:
        return JsonResponse({'error': 'Work experience not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_work_experience(request, experience_id):
    """Delete work experience"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        experience = Experience.objects.get(id=experience_id, user=user)
        experience.delete()
        
        return JsonResponse({'message': 'Work experience deleted successfully'}, status=200)
    
    except Experience.DoesNotExist:
        return JsonResponse({'error': 'Work experience not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== EDUCATION ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_education(request):
    """Add new education"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['school', 'degree', 'field', 'start_date', 'end_date']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        education = Education.objects.create(
            user=user,
            school=data['school'],
            degree=data['degree'],
            field=data['field'],
            start_date=data['start_date'],
            end_date=data['end_date'],
            grade=data.get('grade', ''),
            description=data.get('description', ''),
            skills=data.get('skills', [])
        )
        
        return JsonResponse({
            'message': 'Education added successfully',
            'id': education.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_education(request, education_id):
    """Update education"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        education = Education.objects.get(id=education_id, user=user)
        data = json.loads(request.body)
        
        if 'school' in data:
            education.school = data['school']
        if 'degree' in data:
            education.degree = data['degree']
        if 'field' in data:
            education.field = data['field']
        if 'start_date' in data:
            education.start_date = data['start_date']
        if 'end_date' in data:
            education.end_date = data['end_date']
        if 'grade' in data:
            education.grade = data['grade']
        if 'description' in data:
            education.description = data['description']
        if 'skills' in data:
            education.skills = data['skills']
        
        education.save()
        
        return JsonResponse({'message': 'Education updated successfully'}, status=200)
    
    except Education.DoesNotExist:
        return JsonResponse({'error': 'Education not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_education(request, education_id):
    """Delete education"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        education = Education.objects.get(id=education_id, user=user)
        education.delete()
        
        return JsonResponse({'message': 'Education deleted successfully'}, status=200)
    
    except Education.DoesNotExist:
        return JsonResponse({'error': 'Education not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== CERTIFICATES ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_certificate(request):
    """Add new certificate"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['title', 'issuer', 'date']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        certificate = Certificate.objects.create(
            user=user,
            title=data['title'],
            issuer=data['issuer'],
            date=data['date'],
            credential_id=data.get('credential_id', ''),
            link=data.get('link', '')
        )
        
        return JsonResponse({
            'message': 'Certificate added successfully',
            'id': certificate.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_certificate(request, certificate_id):
    """Update certificate"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        certificate = Certificate.objects.get(id=certificate_id, user=user)
        data = json.loads(request.body)
        
        if 'title' in data:
            certificate.title = data['title']
        if 'issuer' in data:
            certificate.issuer = data['issuer']
        if 'date' in data:
            certificate.date = data['date']
        if 'credential_id' in data:
            certificate.credential_id = data['credential_id']
        if 'link' in data:
            certificate.link = data['link']
        
        certificate.save()
        
        return JsonResponse({'message': 'Certificate updated successfully'}, status=200)
    
    except Certificate.DoesNotExist:
        return JsonResponse({'error': 'Certificate not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_certificate(request, certificate_id):
    """Delete certificate"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        certificate = Certificate.objects.get(id=certificate_id, user=user)
        certificate.delete()
        
        return JsonResponse({'message': 'Certificate deleted successfully'}, status=200)
    
    except Certificate.DoesNotExist:
        return JsonResponse({'error': 'Certificate not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== PROJECTS ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_project(request):
    """Add new project"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['title', 'description']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        project = Project.objects.create(
            user=user,
            title=data['title'],
            description=data['description'],
            link=data.get('link', ''),
            technologies=data.get('technologies', [])
        )
        
        return JsonResponse({
            'message': 'Project added successfully',
            'id': project.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_project(request, project_id):
    """Update project"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        project = Project.objects.get(id=project_id, user=user)
        data = json.loads(request.body)
        
        if 'title' in data:
            project.title = data['title']
        if 'description' in data:
            project.description = data['description']
        if 'link' in data:
            project.link = data['link']
        if 'technologies' in data:
            project.technologies = data['technologies']
        
        project.save()
        
        return JsonResponse({'message': 'Project updated successfully'}, status=200)
    
    except Project.DoesNotExist:
        return JsonResponse({'error': 'Project not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_project(request, project_id):
    """Delete project"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        project = Project.objects.get(id=project_id, user=user)
        project.delete()
        
        return JsonResponse({'message': 'Project deleted successfully'}, status=200)
    
    except Project.DoesNotExist:
        return JsonResponse({'error': 'Project not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== ACHIEVEMENTS ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_achievement(request):
    """Add new achievement"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['title', 'description', 'date']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        achievement = Achievement.objects.create(
            user=user,
            title=data['title'],
            description=data['description'],
            date=data['date']
        )
        
        return JsonResponse({
            'message': 'Achievement added successfully',
            'id': achievement.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_achievement(request, achievement_id):
    """Update achievement"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        achievement = Achievement.objects.get(id=achievement_id, user=user)
        data = json.loads(request.body)
        
        if 'title' in data:
            achievement.title = data['title']
        if 'description' in data:
            achievement.description = data['description']
        if 'date' in data:
            achievement.date = data['date']
        
        achievement.save()
        
        return JsonResponse({'message': 'Achievement updated successfully'}, status=200)
    
    except Achievement.DoesNotExist:
        return JsonResponse({'error': 'Achievement not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_achievement(request, achievement_id):
    """Delete achievement"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        achievement = Achievement.objects.get(id=achievement_id, user=user)
        achievement.delete()
        
        return JsonResponse({'message': 'Achievement deleted successfully'}, status=200)
    
    except Achievement.DoesNotExist:
        return JsonResponse({'error': 'Achievement not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== RESPONSIBILITIES ====================
@csrf_exempt
@require_http_methods(["POST"])
def add_responsibility(request):
    """Add new responsibility"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        
        required_fields = ['title', 'organization', 'description', 'start_date']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({'error': f'{field} is required'}, status=400)
        
        responsibility = Responsibility.objects.create(
            user=user,
            title=data['title'],
            organization=data['organization'],
            description=data['description'],
            start_date=data['start_date'],
            end_date=data.get('end_date', ''),
            current=data.get('current', False)
        )
        
        return JsonResponse({
            'message': 'Responsibility added successfully',
            'id': responsibility.id
        }, status=201)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
def update_responsibility(request, responsibility_id):
    """Update responsibility"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        responsibility = Responsibility.objects.get(id=responsibility_id, user=user)
        data = json.loads(request.body)
        
        if 'title' in data:
            responsibility.title = data['title']
        if 'organization' in data:
            responsibility.organization = data['organization']
        if 'description' in data:
            responsibility.description = data['description']
        if 'start_date' in data:
            responsibility.start_date = data['start_date']
        if 'end_date' in data:
            responsibility.end_date = data['end_date']
        if 'current' in data:
            responsibility.current = data['current']
        
        responsibility.save()
        
        return JsonResponse({'message': 'Responsibility updated successfully'}, status=200)
    
    except Responsibility.DoesNotExist:
        return JsonResponse({'error': 'Responsibility not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_responsibility(request, responsibility_id):
    """Delete responsibility"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        responsibility = Responsibility.objects.get(id=responsibility_id, user=user)
        responsibility.delete()
        
        return JsonResponse({'message': 'Responsibility deleted successfully'}, status=200)
    
    except Responsibility.DoesNotExist:
        return JsonResponse({'error': 'Responsibility not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
