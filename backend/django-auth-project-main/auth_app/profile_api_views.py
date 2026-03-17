from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from django.core.files.storage import default_storage
from django.conf import settings
import os
import json
from .models import CustomUser, UserProfile

@csrf_exempt
@login_required
@require_http_methods(["POST"])
def upload_resume_api(request):
    """
    API endpoint for uploading resume files.
    Validates file type (PDF, DOC, DOCX) and size (max 5MB).
    """
    try:
        if 'resume' not in request.FILES:
            return JsonResponse({
                'success': False,
                'message': 'No file provided'
            }, status=400)
        
        resume_file = request.FILES['resume']
        
        # Validate file type
        valid_extensions = ['pdf', 'doc', 'docx']
        file_ext = resume_file.name.split('.')[-1].lower()
        
        if file_ext not in valid_extensions:
            return JsonResponse({
                'success': False,
                'message': f'Invalid file type. Allowed types: {", ".join(valid_extensions)}'
            }, status=400)
        
        # Validate file size (5MB limit)
        max_size = 5 * 1024 * 1024  # 5MB
        if resume_file.size > max_size:
            return JsonResponse({
                'success': False,
                'message': 'File size exceeds 5MB limit'
            }, status=400)
        
        # Save file
        resume_dir = 'resumes/'
        if not os.path.exists(os.path.join(settings.MEDIA_ROOT, resume_dir)):
            os.makedirs(os.path.join(settings.MEDIA_ROOT, resume_dir))
        
        # Generate unique filename
        filename = f"{request.user.id}_{resume_file.name}"
        file_path = os.path.join(resume_dir, filename)
        
        # Save to media directory
        default_storage.save(file_path, resume_file)
        
        # Update user resume field (if your CustomUser model has one)
        try:
            request.user.resume = file_path
            request.user.save()
        except:
            pass
        
        return JsonResponse({
            'success': True,
            'message': 'Resume uploaded successfully',
            'file_name': resume_file.name,
            'file_size': resume_file.size,
            'file_path': file_path
        }, status=200)
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': f'Error uploading file: {str(e)}'
        }, status=500)


@csrf_exempt
@login_required
@require_http_methods(["POST"])
def add_certification_api(request):
    """
    API endpoint for adding certifications.
    Required fields: title, issuer
    Optional fields: issue_date, credential_id, credential_url
    """
    try:
        data = json.loads(request.body)
        
        # Validate required fields
        if not data.get('title') or not data.get('issuer'):
            return JsonResponse({
                'success': False,
                'message': 'Title and issuer are required'
            }, status=400)
        
        certification_data = {
            'user': request.user,
            'title': data.get('title'),
            'issuer': data.get('issuer'),
            'description': data.get('description', ''),
            'issue_date': data.get('issue_date'),
            'credential_id': data.get('credential_id'),
            'credential_url': data.get('credential_url'),
        }
        
        # Handle file upload if provided
        if 'certificate_file' in request.FILES:
            cert_file = request.FILES['certificate_file']
            
            # Validate file type (PDF only)
            if not cert_file.name.lower().endswith('.pdf'):
                return JsonResponse({
                    'success': False,
                    'message': 'Only PDF files are allowed'
                }, status=400)
            
            # Validate file size (5MB limit)
            max_size = 5 * 1024 * 1024
            if cert_file.size > max_size:
                return JsonResponse({
                    'success': False,
                    'message': 'File size exceeds 5MB limit'
                }, status=400)
            
            # Save file
            cert_dir = 'certificates/'
            if not os.path.exists(os.path.join(settings.MEDIA_ROOT, cert_dir)):
                os.makedirs(os.path.join(settings.MEDIA_ROOT, cert_dir))
            
            filename = f"{request.user.id}_{cert_file.name}"
            file_path = os.path.join(cert_dir, filename)
            default_storage.save(file_path, cert_file)
            
            certification_data['certificate_file'] = file_path
        
        # Create certification object
        # Note: You'll need to have a Certification model in your models.py
        # from auth_app.models import Certification
        # certification = Certification.objects.create(**certification_data)
        
        return JsonResponse({
            'success': True,
            'message': 'Certification added successfully',
            'certification': {
                'id': 1,  # Replace with actual ID
                'title': certification_data['title'],
                'issuer': certification_data['issuer'],
                'description': certification_data.get('description'),
                'credential_url': certification_data.get('credential_url')
            }
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': f'Error adding certification: {str(e)}'
        }, status=500)


@csrf_exempt
@login_required
@require_http_methods(["POST"])
def add_coding_profile_api(request):
    """
    API endpoint for adding coding profiles.
    Supported platforms: leetcode, github, hackerrank, codechef, codeforces, geeksforgeeks
    Required fields: platform, username
    Optional fields: profile_url
    """
    try:
        data = json.loads(request.body)
        
        # Validate required fields
        if not data.get('platform') or not data.get('username'):
            return JsonResponse({
                'success': False,
                'message': 'Platform and username are required'
            }, status=400)
        
        # Validate platform
        valid_platforms = [
            'leetcode', 'github', 'hackerrank', 
            'codechef', 'codeforces', 'geeksforgeeks'
        ]
        platform = data.get('platform').lower()
        
        if platform not in valid_platforms:
            return JsonResponse({
                'success': False,
                'message': f'Invalid platform. Supported platforms: {", ".join(valid_platforms)}'
            }, status=400)
        
        coding_profile_data = {
            'user': request.user,
            'platform': platform,
            'username': data.get('username'),
            'profile_url': data.get('profile_url', ''),
        }
        
        # Generate profile URL if not provided
        if not coding_profile_data['profile_url']:
            base_urls = {
                'leetcode': 'https://leetcode.com/',
                'github': 'https://github.com/',
                'hackerrank': 'https://www.hackerrank.com/profile/',
                'codechef': 'https://www.codechef.com/users/',
                'codeforces': 'https://codeforces.com/profile/',
                'geeksforgeeks': 'https://auth.geeksforgeeks.org/user/'
            }
            coding_profile_data['profile_url'] = base_urls[platform] + data.get('username')
        
        # Create coding profile object
        # Note: You'll need to have a CodingProfile model in your models.py
        # from auth_app.models import CodingProfile
        # coding_profile = CodingProfile.objects.create(**coding_profile_data)
        
        return JsonResponse({
            'success': True,
            'message': 'Coding profile added successfully',
            'coding_profile': {
                'id': 1,  # Replace with actual ID
                'platform': platform,
                'username': coding_profile_data['username'],
                'profile_url': coding_profile_data['profile_url']
            }
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': f'Error adding coding profile: {str(e)}'
        }, status=500)


@csrf_exempt
@require_http_methods(["POST", "DELETE"])
def upload_profile_image(request, user_id):
    """
    Upload or remove a user's profile image.
    Use POST with form-data: image=<file>.
    Use DELETE to remove the image.
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        profile, _ = UserProfile.objects.get_or_create(user=user)

        if request.method == "DELETE":
            profile.profile_image = ''
            profile.save()
            return JsonResponse({'success': True, 'profileImage': ''}, status=200)

        if 'image' not in request.FILES:
            return JsonResponse({'success': False, 'message': 'No image provided'}, status=400)

        image_file = request.FILES['image']
        file_ext = image_file.name.split('.')[-1].lower()
        valid_extensions = ['jpg', 'jpeg', 'png', 'webp']
        if file_ext not in valid_extensions:
            return JsonResponse({'success': False, 'message': 'Invalid image type'}, status=400)

        upload_dir = 'profile_images/'
        if not os.path.exists(os.path.join(settings.MEDIA_ROOT, upload_dir)):
            os.makedirs(os.path.join(settings.MEDIA_ROOT, upload_dir))

        filename = f"{user.id}_{image_file.name}"
        file_path = os.path.join(upload_dir, filename)
        saved_path = default_storage.save(file_path, image_file)
        image_url = request.build_absolute_uri(settings.MEDIA_URL + saved_path)

        profile.profile_image = image_url
        profile.save()

        return JsonResponse({'success': True, 'profileImage': image_url}, status=200)

    except CustomUser.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': f'Upload failed: {str(e)}'}, status=500)


@csrf_exempt
@require_http_methods(["POST", "DELETE"])
def upload_banner_image(request, user_id):
    """
    Upload or remove a user's banner image.
    Use POST with form-data: image=<file>.
    Use DELETE to remove the image.
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        profile, _ = UserProfile.objects.get_or_create(user=user)

        if request.method == "DELETE":
            profile.banner_image = ''
            profile.save()
            return JsonResponse({'success': True, 'bannerImage': ''}, status=200)

        if 'image' not in request.FILES:
            return JsonResponse({'success': False, 'message': 'No image provided'}, status=400)

        image_file = request.FILES['image']
        file_ext = image_file.name.split('.')[-1].lower()
        valid_extensions = ['jpg', 'jpeg', 'png', 'webp']
        if file_ext not in valid_extensions:
            return JsonResponse({'success': False, 'message': 'Invalid image type'}, status=400)

        upload_dir = 'banner_images/'
        if not os.path.exists(os.path.join(settings.MEDIA_ROOT, upload_dir)):
            os.makedirs(os.path.join(settings.MEDIA_ROOT, upload_dir))

        filename = f"{user.id}_{image_file.name}"
        file_path = os.path.join(upload_dir, filename)
        saved_path = default_storage.save(file_path, image_file)
        image_url = request.build_absolute_uri(settings.MEDIA_URL + saved_path)

        profile.banner_image = image_url
        profile.save()

        return JsonResponse({'success': True, 'bannerImage': image_url}, status=200)

    except CustomUser.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': f'Upload failed: {str(e)}'}, status=500)
