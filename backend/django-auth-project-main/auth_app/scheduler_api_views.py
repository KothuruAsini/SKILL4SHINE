"""
Interview Scheduler API Views
Handles CRUD operations for scheduled interviews
"""

import json
import logging
from datetime import datetime, timedelta
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.db.models import Q
from .models import ScheduledInterview, Interview

User = get_user_model()
logger = logging.getLogger(__name__)

INTERVIEW_START_RULES = [
    "Practice is allowed only on the scheduled date.",
    "Only one proctored interview can be started per user per day.",
    "A new interview cannot start while another interview session is active.",
    "English is the only allowed language for this interview session.",
    "Face visibility, tab switch, and suspicious activity are monitored during the session."
]


def _validate_start_eligibility(user, scheduled_interview):
    if scheduled_interview.status != 'scheduled':
        return 'This interview is not in scheduled state'

    today = timezone.localdate()
    if scheduled_interview.scheduled_date != today:
        return f'Practice is allowed only on scheduled day ({scheduled_interview.scheduled_date})'

    has_active_interview = Interview.objects.filter(
        user=user,
        completed_at__isnull=True
    ).exists()
    if has_active_interview:
        return 'You already have an active interview session. Complete it before starting a new one.'

    already_started_today = Interview.objects.filter(
        user=user,
        started_at__date=today,
        scheduled_from__isnull=False
    ).exists()
    if already_started_today:
        return 'Only one scheduled proctored interview is allowed per day.'

    return None


@csrf_exempt
def create_scheduled_interview(request):
    """Create a new scheduled interview"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        username = data.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        
        # Create scheduled interview
        scheduled_interview = ScheduledInterview.objects.create(
            user=user,
            title=data.get('title', 'Mock Interview'),
            interview_type=data.get('interviewType', 'technical'),
            difficulty=data.get('difficulty', 'intermediate'),
            job_role=data.get('jobRole', 'Software Engineer'),
            domain=data.get('domain', ''),
            scheduled_date=data.get('scheduledDate'),
            scheduled_time=data.get('scheduledTime'),
            duration_minutes=int(data.get('durationMinutes', 30)),
            reminder_enabled=data.get('reminderEnabled', True),
            reminder_minutes_before=int(data.get('reminderMinutesBefore', 15)),
            description=data.get('description', ''),
            notes=data.get('notes', '')
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Interview scheduled successfully',
            'scheduledInterview': {
                'id': scheduled_interview.id,
                'title': scheduled_interview.title,
                'interviewType': scheduled_interview.interview_type,
                'difficulty': scheduled_interview.difficulty,
                'jobRole': scheduled_interview.job_role,
                'domain': scheduled_interview.domain,
                'scheduledDate': str(scheduled_interview.scheduled_date),
                'scheduledTime': str(scheduled_interview.scheduled_time),
                'durationMinutes': scheduled_interview.duration_minutes,
                'status': scheduled_interview.status,
                'reminderEnabled': scheduled_interview.reminder_enabled,
                'reminderMinutesBefore': scheduled_interview.reminder_minutes_before,
                'description': scheduled_interview.description,
                'notes': scheduled_interview.notes,
                'createdAt': scheduled_interview.created_at.isoformat()
            }
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error creating scheduled interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_scheduled_interviews(request):
    """Get all scheduled interviews for a user"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        username = request.GET.get('username')
        status_filter = request.GET.get('status', 'all')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        
        # Build query
        query = Q(user=user)
        if status_filter != 'all':
            query &= Q(status=status_filter)
        
        scheduled_interviews = ScheduledInterview.objects.filter(query)
        
        # Update missed interviews
        now = timezone.now()
        for interview in scheduled_interviews:
            if interview.is_past_due and interview.status == 'scheduled':
                interview.status = 'missed'
                interview.save()
        
        # Prepare response
        interviews_list = []
        for interview in scheduled_interviews:
            interviews_list.append({
                'id': interview.id,
                'title': interview.title,
                'interviewType': interview.interview_type,
                'difficulty': interview.difficulty,
                'jobRole': interview.job_role,
                'domain': interview.domain,
                'scheduledDate': str(interview.scheduled_date),
                'scheduledTime': str(interview.scheduled_time),
                'durationMinutes': interview.duration_minutes,
                'status': interview.status,
                'reminderEnabled': interview.reminder_enabled,
                'reminderMinutesBefore': interview.reminder_minutes_before,
                'description': interview.description,
                'notes': interview.notes,
                'isPastDue': interview.is_past_due,
                'createdAt': interview.created_at.isoformat(),
                'updatedAt': interview.updated_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'scheduledInterviews': interviews_list,
            'total': len(interviews_list)
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting scheduled interviews: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_scheduled_interview_detail(request, schedule_id):
    """Get details of a specific scheduled interview"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        username = request.GET.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        interview = ScheduledInterview.objects.get(id=schedule_id, user=user)
        
        return JsonResponse({
            'success': True,
            'scheduledInterview': {
                'id': interview.id,
                'title': interview.title,
                'interviewType': interview.interview_type,
                'difficulty': interview.difficulty,
                'jobRole': interview.job_role,
                'domain': interview.domain,
                'scheduledDate': str(interview.scheduled_date),
                'scheduledTime': str(interview.scheduled_time),
                'durationMinutes': interview.duration_minutes,
                'status': interview.status,
                'reminderEnabled': interview.reminder_enabled,
                'reminderMinutesBefore': interview.reminder_minutes_before,
                'description': interview.description,
                'notes': interview.notes,
                'isPastDue': interview.is_past_due,
                'completedInterviewId': interview.completed_interview.id if interview.completed_interview else None,
                'createdAt': interview.created_at.isoformat(),
                'updatedAt': interview.updated_at.isoformat()
            }
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except ScheduledInterview.DoesNotExist:
        return JsonResponse({'error': 'Scheduled interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting scheduled interview detail: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def update_scheduled_interview(request, schedule_id):
    """Update a scheduled interview"""
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        username = data.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        interview = ScheduledInterview.objects.get(id=schedule_id, user=user)
        
        # Update fields
        if 'title' in data:
            interview.title = data['title']
        if 'interviewType' in data:
            interview.interview_type = data['interviewType']
        if 'difficulty' in data:
            interview.difficulty = data['difficulty']
        if 'jobRole' in data:
            interview.job_role = data['jobRole']
        if 'domain' in data:
            interview.domain = data['domain']
        if 'scheduledDate' in data:
            interview.scheduled_date = data['scheduledDate']
        if 'scheduledTime' in data:
            interview.scheduled_time = data['scheduledTime']
        if 'durationMinutes' in data:
            interview.duration_minutes = int(data['durationMinutes'])
        if 'status' in data:
            interview.status = data['status']
        if 'reminderEnabled' in data:
            interview.reminder_enabled = data['reminderEnabled']
        if 'reminderMinutesBefore' in data:
            interview.reminder_minutes_before = int(data['reminderMinutesBefore'])
        if 'description' in data:
            interview.description = data['description']
        if 'notes' in data:
            interview.notes = data['notes']
        
        interview.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Scheduled interview updated successfully',
            'scheduledInterview': {
                'id': interview.id,
                'title': interview.title,
                'interviewType': interview.interview_type,
                'difficulty': interview.difficulty,
                'jobRole': interview.job_role,
                'domain': interview.domain,
                'scheduledDate': str(interview.scheduled_date),
                'scheduledTime': str(interview.scheduled_time),
                'durationMinutes': interview.duration_minutes,
                'status': interview.status,
                'reminderEnabled': interview.reminder_enabled,
                'reminderMinutesBefore': interview.reminder_minutes_before,
                'description': interview.description,
                'notes': interview.notes,
                'updatedAt': interview.updated_at.isoformat()
            }
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except ScheduledInterview.DoesNotExist:
        return JsonResponse({'error': 'Scheduled interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error updating scheduled interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def delete_scheduled_interview(request, schedule_id):
    """Delete a scheduled interview"""
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        username = request.GET.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        interview = ScheduledInterview.objects.get(id=schedule_id, user=user)
        
        interview.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Scheduled interview deleted successfully'
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except ScheduledInterview.DoesNotExist:
        return JsonResponse({'error': 'Scheduled interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error deleting scheduled interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def check_scheduled_interview_start(request, schedule_id):
    """Validate if a scheduled interview can be started and return mandatory rules"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = User.objects.get(username=username)
        scheduled_interview = ScheduledInterview.objects.get(id=schedule_id, user=user)

        validation_error = _validate_start_eligibility(user, scheduled_interview)
        if validation_error:
            return JsonResponse({
                'success': False,
                'eligible': False,
                'error': validation_error,
                'rules': INTERVIEW_START_RULES,
                'language': 'english',
                'proctored': True
            }, status=403)

        return JsonResponse({
            'success': True,
            'eligible': True,
            'rules': INTERVIEW_START_RULES,
            'language': 'english',
            'proctored': True,
            'scheduledInterview': {
                'id': scheduled_interview.id,
                'title': scheduled_interview.title,
                'interviewType': scheduled_interview.interview_type,
                'difficulty': scheduled_interview.difficulty,
                'jobRole': scheduled_interview.job_role,
                'domain': scheduled_interview.domain,
                'durationMinutes': scheduled_interview.duration_minutes,
                'scheduledDate': str(scheduled_interview.scheduled_date),
                'scheduledTime': str(scheduled_interview.scheduled_time)
            }
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except ScheduledInterview.DoesNotExist:
        return JsonResponse({'error': 'Scheduled interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error checking scheduled interview start: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def start_scheduled_interview(request, schedule_id):
    """Start a scheduled interview (create actual interview session)"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        username = data.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        requested_language = str(data.get('language', 'english')).strip().lower()
        if requested_language not in ['english', 'en', 'en-us', 'en-gb']:
            return JsonResponse({'error': 'Only English language is allowed for interview practice.'}, status=400)

        is_proctored = data.get('proctored', True)
        if not is_proctored:
            return JsonResponse({'error': 'Proctored mode is required for scheduled interview practice.'}, status=400)
        
        user = User.objects.get(username=username)
        scheduled_interview = ScheduledInterview.objects.get(id=schedule_id, user=user)

        validation_error = _validate_start_eligibility(user, scheduled_interview)
        if validation_error:
            return JsonResponse({'error': validation_error}, status=403)
        
        # Create actual interview session
        interview = Interview.objects.create(
            user=user,
            interview_type=scheduled_interview.interview_type,
            difficulty=scheduled_interview.difficulty,
            mode=data.get('mode', 'free'),
            job_role=scheduled_interview.job_role,
            domain=scheduled_interview.domain,
            duration_minutes=scheduled_interview.duration_minutes,
            started_at=timezone.now(),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            ip_address=request.META.get('REMOTE_ADDR', '')
        )
        
        # Update scheduled interview status
        scheduled_interview.status = 'completed'
        scheduled_interview.completed_interview = interview
        scheduled_interview.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Interview started successfully',
            'interviewId': interview.id,
            'scheduledInterviewId': scheduled_interview.id,
            'interviewType': scheduled_interview.interview_type,
            'difficulty': scheduled_interview.difficulty,
            'jobRole': scheduled_interview.job_role,
            'domain': scheduled_interview.domain,
            'durationMinutes': scheduled_interview.duration_minutes,
            'language': 'english',
            'proctored': True,
            'rules': INTERVIEW_START_RULES
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except ScheduledInterview.DoesNotExist:
        return JsonResponse({'error': 'Scheduled interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error starting scheduled interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
