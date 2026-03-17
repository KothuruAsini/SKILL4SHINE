from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from django.core.exceptions import ObjectDoesNotExist
import json
from .models import (
    CustomUser,
    UserProfile,
    Education,
    Experience,
    Project,
    Certificate,
    Achievement,
    Skill
)


@csrf_exempt
@require_http_methods(["GET", "PUT"])
def user_profile_view(request, user_id=None):
    """
    Get or update user profile
    """
    try:
        if user_id:
            user = CustomUser.objects.get(id=user_id)
        else:
            # Get from session or request
            user = request.user if request.user.is_authenticated else None
            if not user:
                return JsonResponse({'error': 'User not authenticated'}, status=401)
        
        if request.method == 'GET':
            # Get or create profile
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # Get all related data
            education = list(Education.objects.filter(user=user).values())
            experience = list(Experience.objects.filter(user=user).values())
            projects = list(Project.objects.filter(user=user).values())
            certificates = list(Certificate.objects.filter(user=user).values())
            achievements = list(Achievement.objects.filter(user=user).values())
            skills = list(Skill.objects.filter(user=user).values_list('name', flat=True))
            
            data = {
                'name': user.username,
                'email': user.email,
                'phone': profile.phone or '',
                'location': profile.location or '',
                'college': profile.college or '',
                'about': profile.about or '',
                'profileImage': profile.profile_image or '',
                'bannerImage': profile.banner_image or '',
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
                    'codeforces': profile.codeforces or '',
                    'codechef': profile.codechef or '',
                    'leetcode': profile.leetcode or '',
                    'hackerrank': profile.hackerrank or '',
                    'geeksforgeeks': profile.geeksforgeeks or '',
                },
                'education': education,
                'experience': experience,
                'projects': projects,
                'certificates': certificates,
                'achievements': achievements,
                'skills': skills,
            }
            
            return JsonResponse(data, status=200)
        
        elif request.method == 'PUT':
            data = json.loads(request.body)
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # Update profile fields
            profile.phone = data.get('phone', profile.phone)
            profile.location = data.get('location', profile.location)
            profile.college = data.get('college', profile.college)
            profile.about = data.get('about', profile.about)
            profile.profile_image = data.get('profileImage', profile.profile_image)
            profile.banner_image = data.get('bannerImage', profile.banner_image)
            
            # Update social links
            social_links = data.get('socialLinks', {})
            profile.linkedin = social_links.get('linkedin', profile.linkedin)
            profile.github = social_links.get('github', profile.github)
            profile.twitter = social_links.get('twitter', profile.twitter)
            profile.instagram = social_links.get('instagram', profile.instagram)
            profile.website = social_links.get('website', profile.website)
            profile.codeforces = social_links.get('codeforces', profile.codeforces)
            profile.codechef = social_links.get('codechef', profile.codechef)
            profile.leetcode = social_links.get('leetcode', profile.leetcode)
            profile.hackerrank = social_links.get('hackerrank', profile.hackerrank)
            profile.geeksforgeeks = social_links.get('geeksforgeeks', profile.geeksforgeeks)
            
            profile.save()
            
            return JsonResponse({'message': 'Profile updated successfully'}, status=200)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def education_list_view(request, user_id):
    """
    Get all education entries or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            education = list(Education.objects.filter(user=user).values())
            return JsonResponse({'education': education}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            education = Education.objects.create(
                user=user,
                school=data['school'],
                degree=data['degree'],
                field=data['field'],
                start_date=data['startDate'],
                end_date=data['endDate'],
                grade=data.get('grade', ''),
                description=data.get('description', ''),
                skills=data.get('skills', [])
            )
            return JsonResponse({'message': 'Education added', 'id': education.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def education_detail_view(request, user_id, education_id):
    """
    Update or delete an education entry
    """
    try:
        education = Education.objects.get(id=education_id, user_id=user_id)
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            education.school = data.get('school', education.school)
            education.degree = data.get('degree', education.degree)
            education.field = data.get('field', education.field)
            education.start_date = data.get('startDate', education.start_date)
            education.end_date = data.get('endDate', education.end_date)
            education.grade = data.get('grade', education.grade)
            education.description = data.get('description', education.description)
            education.skills = data.get('skills', education.skills)
            education.save()
            return JsonResponse({'message': 'Education updated'}, status=200)
        
        elif request.method == 'DELETE':
            education.delete()
            return JsonResponse({'message': 'Education deleted'}, status=200)
    
    except Education.DoesNotExist:
        return JsonResponse({'error': 'Education not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def experience_list_view(request, user_id):
    """
    Get all experience entries or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            experience = list(Experience.objects.filter(user=user).values())
            return JsonResponse({'experience': experience}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            experience = Experience.objects.create(
                user=user,
                role=data['role'],
                company=data['company'],
                start_date=data['startDate'],
                end_date=data.get('endDate', ''),
                current=data.get('current', False),
                description=data['description']
            )
            return JsonResponse({'message': 'Experience added', 'id': experience.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def experience_detail_view(request, user_id, experience_id):
    """
    Update or delete an experience entry
    """
    try:
        experience = Experience.objects.get(id=experience_id, user_id=user_id)
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            experience.role = data.get('role', experience.role)
            experience.company = data.get('company', experience.company)
            experience.start_date = data.get('startDate', experience.start_date)
            experience.end_date = data.get('endDate', experience.end_date)
            experience.current = data.get('current', experience.current)
            experience.description = data.get('description', experience.description)
            experience.save()
            return JsonResponse({'message': 'Experience updated'}, status=200)
        
        elif request.method == 'DELETE':
            experience.delete()
            return JsonResponse({'message': 'Experience deleted'}, status=200)
    
    except Experience.DoesNotExist:
        return JsonResponse({'error': 'Experience not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def project_list_view(request, user_id):
    """
    Get all projects or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            projects = list(Project.objects.filter(user=user).values())
            return JsonResponse({'projects': projects}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            project = Project.objects.create(
                user=user,
                title=data['title'],
                description=data['description'],
                link=data.get('link', ''),
                technologies=data.get('technologies', [])
            )
            return JsonResponse({'message': 'Project added', 'id': project.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def project_detail_view(request, user_id, project_id):
    """
    Update or delete a project
    """
    try:
        project = Project.objects.get(id=project_id, user_id=user_id)
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            project.title = data.get('title', project.title)
            project.description = data.get('description', project.description)
            project.link = data.get('link', project.link)
            project.technologies = data.get('technologies', project.technologies)
            project.save()
            return JsonResponse({'message': 'Project updated'}, status=200)
        
        elif request.method == 'DELETE':
            project.delete()
            return JsonResponse({'message': 'Project deleted'}, status=200)
    
    except Project.DoesNotExist:
        return JsonResponse({'error': 'Project not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def certificate_list_view(request, user_id):
    """
    Get all certificates or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            certificates = list(Certificate.objects.filter(user=user).values())
            return JsonResponse({'certificates': certificates}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            certificate = Certificate.objects.create(
                user=user,
                title=data['title'],
                issuer=data['issuer'],
                date=data['date'],
                credential_id=data.get('credentialId', ''),
                link=data.get('link', '')
            )
            return JsonResponse({'message': 'Certificate added', 'id': certificate.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def certificate_detail_view(request, user_id, certificate_id):
    """
    Update or delete a certificate
    """
    try:
        certificate = Certificate.objects.get(id=certificate_id, user_id=user_id)
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            certificate.title = data.get('title', certificate.title)
            certificate.issuer = data.get('issuer', certificate.issuer)
            certificate.date = data.get('date', certificate.date)
            certificate.credential_id = data.get('credentialId', certificate.credential_id)
            certificate.link = data.get('link', certificate.link)
            certificate.save()
            return JsonResponse({'message': 'Certificate updated'}, status=200)
        
        elif request.method == 'DELETE':
            certificate.delete()
            return JsonResponse({'message': 'Certificate deleted'}, status=200)
    
    except Certificate.DoesNotExist:
        return JsonResponse({'error': 'Certificate not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def achievement_list_view(request, user_id):
    """
    Get all achievements or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            achievements = list(Achievement.objects.filter(user=user).values())
            return JsonResponse({'achievements': achievements}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            achievement = Achievement.objects.create(
                user=user,
                title=data['title'],
                description=data['description'],
                date=data['date']
            )
            return JsonResponse({'message': 'Achievement added', 'id': achievement.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def achievement_detail_view(request, user_id, achievement_id):
    """
    Update or delete an achievement
    """
    try:
        achievement = Achievement.objects.get(id=achievement_id, user_id=user_id)
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            achievement.title = data.get('title', achievement.title)
            achievement.description = data.get('description', achievement.description)
            achievement.date = data.get('date', achievement.date)
            achievement.save()
            return JsonResponse({'message': 'Achievement updated'}, status=200)
        
        elif request.method == 'DELETE':
            achievement.delete()
            return JsonResponse({'message': 'Achievement deleted'}, status=200)
    
    except Achievement.DoesNotExist:
        return JsonResponse({'error': 'Achievement not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def skill_list_view(request, user_id):
    """
    Get all skills or create a new one
    """
    try:
        user = CustomUser.objects.get(id=user_id)
        
        if request.method == 'GET':
            skills = list(Skill.objects.filter(user=user).values_list('name', flat=True))
            return JsonResponse({'skills': skills}, status=200)
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            skill = Skill.objects.create(
                user=user,
                name=data['name']
            )
            return JsonResponse({'message': 'Skill added', 'id': skill.id}, status=201)
    
    except CustomUser.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def skill_delete_view(request, user_id, skill_name):
    """
    Delete a skill
    """
    try:
        skill = Skill.objects.get(user_id=user_id, name=skill_name)
        skill.delete()
        return JsonResponse({'message': 'Skill deleted'}, status=200)
    
    except Skill.DoesNotExist:
        return JsonResponse({'error': 'Skill not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
