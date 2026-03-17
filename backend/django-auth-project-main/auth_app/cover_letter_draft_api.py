"""
Cover Letter Draft API Views
Handles permanent draft saving, history, editing, and version control
Includes backend management for skills and achievements
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db.models import Q
import json
from .models import CustomUser, CoverLetterDraft


# ==================== SAVE DRAFT ====================

@csrf_exempt
@require_http_methods(["POST"])
def save_cover_letter_draft(request):
    """
    Save a new permanent cover letter draft or update existing one
    POST: { user_id, title, cover_letter_data, draft_id }
    
    cover_letter_data structure:
    {
        "personalInfo": {
            "fullName": "...",
            "email": "...",
            "phone": "...",
            "address": "...",
            "linkedin": "...",
            "portfolio": "..."
        },
        "jobInfo": {
            "position": "...",
            "company": "...",
            "companyAddress": "...",
            "hiringManager": "...",
            "howDidYouFind": "..."
        },
        "content": {
            "introduction": "...",
            "body": "...",
            "skills": [...],
            "achievements": [...],
            "closing": "..."
        }
    }
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        title = data.get('title', 'Untitled Cover Letter')
        cover_letter_data = data.get('cover_letter_data')
        draft_id = data.get('draft_id')  # If updating existing draft
        
        if not user_id or not cover_letter_data:
            return JsonResponse({
                'error': 'User ID and cover letter data are required'
            }, status=400)
        
        # Get user
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Create or update draft
        if draft_id:
            # Update existing draft
            try:
                draft = CoverLetterDraft.objects.get(id=draft_id, user=user)
                draft.title = title
                draft.cover_letter_data = cover_letter_data
                draft.save()
                message = 'Draft updated successfully'
                created = False
            except CoverLetterDraft.DoesNotExist:
                return JsonResponse({'error': 'Draft not found'}, status=404)
        else:
            # Create new draft
            # Deactivate other active drafts
            CoverLetterDraft.objects.filter(user=user, is_active=True).update(is_active=False)
            
            draft = CoverLetterDraft.objects.create(
                user=user,
                title=title,
                cover_letter_data=cover_letter_data,
                is_active=True
            )
            message = 'Draft saved successfully'
            created = True
        
        return JsonResponse({
            'success': True,
            'message': message,
            'draft': {
                'id': draft.id,
                'title': draft.title,
                'version': draft.version,
                'is_active': draft.is_active,
                'created_at': draft.created_at.isoformat(),
                'updated_at': draft.updated_at.isoformat()
            },
            'created': created
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET DRAFT HISTORY ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_cover_letter_drafts(request):
    """
    Get all cover letter drafts for a user (history)
    GET: ?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Get all drafts for user
        drafts = CoverLetterDraft.objects.filter(user=user).order_by('-updated_at')
        
        drafts_list = [{
            'id': draft.id,
            'title': draft.title,
            'version': draft.version,
            'is_active': draft.is_active,
            'created_at': draft.created_at.isoformat(),
            'updated_at': draft.updated_at.isoformat(),
            'preview': {
                'fullName': draft.cover_letter_data.get('personalInfo', {}).get('fullName', 'N/A'),
                'company': draft.cover_letter_data.get('jobInfo', {}).get('company', 'N/A'),
                'position': draft.cover_letter_data.get('jobInfo', {}).get('position', 'N/A'),
            }
        } for draft in drafts]
        
        return JsonResponse({
            'success': True,
            'drafts': drafts_list,
            'count': len(drafts_list)
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET SPECIFIC DRAFT ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_cover_letter_draft(request, draft_id):
    """
    Get a specific cover letter draft by ID
    GET: /api/cover-letter-draft/{draft_id}/?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        try:
            draft = CoverLetterDraft.objects.get(id=draft_id, user=user)
        except CoverLetterDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        return JsonResponse({
            'success': True,
            'draft': {
                'id': draft.id,
                'title': draft.title,
                'version': draft.version,
                'is_active': draft.is_active,
                'cover_letter_data': draft.cover_letter_data,
                'created_at': draft.created_at.isoformat(),
                'updated_at': draft.updated_at.isoformat()
            }
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== DELETE DRAFT ====================

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_cover_letter_draft(request, draft_id):
    """
    Delete a cover letter draft
    DELETE: /api/cover-letter-draft/{draft_id}/?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        try:
            draft = CoverLetterDraft.objects.get(id=draft_id, user=user)
        except CoverLetterDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        draft.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Draft deleted successfully'
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET SKILLS ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_cover_letter_skills(request):
    """
    Get all skills from user's cover letter drafts
    GET: ?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Get all skills from all drafts
        all_skills = []
        drafts = CoverLetterDraft.objects.filter(user=user)
        
        for draft in drafts:
            skills = draft.cover_letter_data.get('content', {}).get('skills', [])
            all_skills.extend(skills)
        
        # Remove duplicates while preserving order
        unique_skills = []
        seen = set()
        for skill in all_skills:
            if skill and skill.lower() not in seen:
                seen.add(skill.lower())
                unique_skills.append(skill)
        
        return JsonResponse({
            'success': True,
            'skills': unique_skills,
            'count': len(unique_skills)
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET ACHIEVEMENTS ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_cover_letter_achievements(request):
    """
    Get all achievements from user's cover letter drafts
    GET: ?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Get all achievements from all drafts
        all_achievements = []
        drafts = CoverLetterDraft.objects.filter(user=user)
        
        for draft in drafts:
            achievements = draft.cover_letter_data.get('content', {}).get('achievements', [])
            all_achievements.extend(achievements)
        
        # Remove duplicates while preserving order
        unique_achievements = []
        seen = set()
        for achievement in all_achievements:
            if achievement and achievement.lower() not in seen:
                seen.add(achievement.lower())
                unique_achievements.append(achievement)
        
        return JsonResponse({
            'success': True,
            'achievements': unique_achievements,
            'count': len(unique_achievements)
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== SAVE SKILLS ====================

@csrf_exempt
@require_http_methods(["POST"])
def save_cover_letter_skills(request):
    """
    Save/add skills to cover letter drafts
    POST: { user_id, draft_id, skills: [...] }
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        draft_id = data.get('draft_id')
        skills = data.get('skills', [])
        
        if not user_id or not draft_id or not isinstance(skills, list):
            return JsonResponse({
                'error': 'User ID, draft ID, and skills array are required'
            }, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        try:
            draft = CoverLetterDraft.objects.get(id=draft_id, user=user)
        except CoverLetterDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        # Update skills in cover letter data
        if 'content' not in draft.cover_letter_data:
            draft.cover_letter_data['content'] = {}
        
        draft.cover_letter_data['content']['skills'] = skills
        draft.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Skills saved successfully',
            'skills': skills
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== SAVE ACHIEVEMENTS ====================

@csrf_exempt
@require_http_methods(["POST"])
def save_cover_letter_achievements(request):
    """
    Save/add achievements to cover letter drafts
    POST: { user_id, draft_id, achievements: [...] }
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        draft_id = data.get('draft_id')
        achievements = data.get('achievements', [])
        
        if not user_id or not draft_id or not isinstance(achievements, list):
            return JsonResponse({
                'error': 'User ID, draft ID, and achievements array are required'
            }, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        try:
            draft = CoverLetterDraft.objects.get(id=draft_id, user=user)
        except CoverLetterDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        # Update achievements in cover letter data
        if 'content' not in draft.cover_letter_data:
            draft.cover_letter_data['content'] = {}
        
        draft.cover_letter_data['content']['achievements'] = achievements
        draft.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Achievements saved successfully',
            'achievements': achievements
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
