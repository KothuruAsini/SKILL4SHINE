"""
Preferred Courses API Views
Handles user course preferences and wishlist functionality
"""

import json
import logging
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model
from .models import (
    Course,
    PreferredCourse,
    CourseMaterial,
    CourseEnrollment,
    CoursePracticeTaskSubmission,
)

User = get_user_model()
logger = logging.getLogger(__name__)


def _resolve_user(username=None, user_id=None, email=None):
    if user_id:
        return User.objects.filter(id=user_id).first()
    if username:
        return User.objects.filter(username__iexact=username).first()
    if email:
        return User.objects.filter(email__iexact=email).first()
    return None


def _get_material_title(material):
    if material.material_type == 'video' and material.video:
        return material.video.title
    if material.material_type == 'concept' and material.concept:
        return material.concept.title
    return f'Lesson {material.order or material.id}'


def _serialize_practice_modules(course, enrollment=None):
    materials = list(
        CourseMaterial.objects.filter(course=course)
        .select_related('video', 'concept')
        .order_by('order', 'id')
    )
    submission_ids = set()
    if enrollment:
        submission_ids = set(
            CoursePracticeTaskSubmission.objects.filter(enrollment=enrollment)
            .values_list('material_id', flat=True)
        )

    practice_modules = []
    for index, material in enumerate(materials, start=1):
        practice_modules.append({
            'id': material.id,
            'module_id': material.id,
            'title': f'Practice: {_get_material_title(material)}',
            'description': (
                f"Complete a practical exercise for {_get_material_title(material)}."
            ),
            'task_type': 'coding' if material.material_type == 'concept' else 'exercise',
            'type': 'practice',
            'order': index,
            'duration_minutes': material.video.duration_minutes if material.material_type == 'video' and material.video else 5,
            'is_completed': material.id in submission_ids,
            'is_locked': False,
            'task_data': {
                'material_type': material.material_type,
                'title': _get_material_title(material),
            },
        })
    return practice_modules


@csrf_exempt
def get_preferred_courses(request):
    """Get preferred courses for a user"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        preferred = PreferredCourse.objects.filter(user=user).select_related('course')

        items = []
        for pref in preferred:
            course = pref.course
            practice_modules = _serialize_practice_modules(course)
            items.append({
                'id': course.id,
                'course_id': course.id,
                'title': course.title,
                'name': course.title,
                'role': course.role,
                'domain': course.domain if hasattr(course, 'domain') else course.topic,
                'category': course.topic,
                'topic': course.topic,
                'difficulty': course.difficulty,
                'level': course.difficulty,
                'description': course.description,
                'shortDescription': course.description,
                'thumbnail': course.thumbnail if hasattr(course, 'thumbnail') else None,
                'duration_hours': course.duration_hours,
                'estimated_hours': course.duration_hours,
                'lesson_count': course.lesson_count,
                'lessons': course.lesson_count,
                'duration': f"{course.duration_hours}h",
                'rating': getattr(course, 'rating', 4.5),
                'average_rating': getattr(course, 'rating', 4.5),
                'tags': course.tags or [],
                'has_practice': bool(practice_modules),
                'practice_modules': practice_modules,
                'added_at': pref.added_at.isoformat(),
                'updated_at': pref.updated_at.isoformat(),
            })

        return JsonResponse({
            'success': True,
            'courses': items,
            'total': len(items),
        })
    except Exception as e:
        logger.error(f"Error getting preferred courses: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def add_preferred_course(request):
    """Add a course to user's preferred list"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        course_id = data.get('course_id') or data.get('courseId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not course_id:
            return JsonResponse({'error': 'Course ID is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        course = Course.objects.get(id=course_id)

        preferred, created = PreferredCourse.objects.get_or_create(
            user=user,
            course=course,
        )

        if not created:
            return JsonResponse({
                'success': True,
                'message': 'Course already in preferences',
                'new': False
            })

        return JsonResponse({
            'success': True,
            'message': 'Course added to preferences',
            'preferredId': preferred.id,
            'courseId': course.id,
            'new': True
        })
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except Exception as e:
        logger.error(f"Error adding preferred course: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def remove_preferred_course(request):
    """Remove a course from user's preferred list"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        course_id = data.get('course_id') or data.get('courseId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not course_id:
            return JsonResponse({'error': 'Course ID is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        preferred = PreferredCourse.objects.filter(user=user, course_id=course_id).first()
        
        if not preferred:
            return JsonResponse({
                'success': True,
                'message': 'Course not in preferences',
                'deleted': False
            })

        preferred.delete()

        return JsonResponse({
            'success': True,
            'message': 'Course removed from preferences',
            'courseId': course_id,
            'deleted': True
        })
    except Exception as e:
        logger.error(f"Error removing preferred course: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def toggle_preferred_course(request):
    """Toggle course preference (add or remove)"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        course_id = data.get('course_id') or data.get('courseId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not course_id:
            return JsonResponse({'error': 'Course ID is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        course = Course.objects.get(id=course_id)

        preferred = PreferredCourse.objects.filter(user=user, course_id=course_id).first()
        
        if preferred:
            preferred.delete()
            return JsonResponse({
                'success': True,
                'message': 'Course removed from preferences',
                'isPreferred': False,
                'courseId': course_id
            })
        else:
            PreferredCourse.objects.create(user=user, course=course)
            return JsonResponse({
                'success': True,
                'message': 'Course added to preferences',
                'isPreferred': True,
                'courseId': course_id
            })
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except Exception as e:
        logger.error(f"Error toggling preferred course: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def check_preferred_course(request):
    """Check if a course is in user's preferred list"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        course_id = request.GET.get('course_id') or request.GET.get('courseId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not course_id:
            return JsonResponse({'error': 'Course ID is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        is_preferred = PreferredCourse.objects.filter(
            user=user, 
            course_id=course_id
        ).exists()

        return JsonResponse({
            'success': True,
            'isPreferred': is_preferred,
            'courseId': course_id
        })
    except Exception as e:
        logger.error(f"Error checking preferred course: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_practice_modules(request, course_id):
    """Return practice modules for a course using existing materials."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        user_id = request.GET.get('user_id') or request.GET.get('userId')
        email = request.GET.get('email')

        user = _resolve_user(username=username, user_id=user_id, email=email) if any([username, user_id, email]) else None
        course = Course.objects.get(id=course_id)
        enrollment = None
        if user:
            enrollment = CourseEnrollment.objects.filter(user=user, course=course).first()

        practice_modules = _serialize_practice_modules(course, enrollment=enrollment)

        return JsonResponse({
            'success': True,
            'course': {
                'id': course.id,
                'title': course.title,
                'description': course.description,
            },
            'has_practice': bool(practice_modules),
            'practice_modules': practice_modules,
        })
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting practice modules: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def complete_practice_task(request, task_id):
    """Persist completion for a material-backed practice task."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.headers.get('X-Username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')
        task_submission = data.get('task_submission') or {}

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)

        material = CourseMaterial.objects.select_related('course').get(id=task_id)
        enrollment, _ = CourseEnrollment.objects.get_or_create(
            user=user,
            course=material.course,
            defaults={'status': 'enrolled', 'progress_percent': 0}
        )
        submission, created = CoursePracticeTaskSubmission.objects.update_or_create(
            enrollment=enrollment,
            material=material,
            defaults={'submission_data': task_submission},
        )
        if created:
            enrollment.practice_tasks_completed += 1
            enrollment.save(update_fields=['practice_tasks_completed', 'updated_at'])

        materials = list(CourseMaterial.objects.filter(course=material.course).order_by('order', 'id'))
        next_task_id = None
        for index, candidate in enumerate(materials):
            if candidate.id == material.id and index < len(materials) - 1:
                next_task_id = materials[index + 1].id
                break

        return JsonResponse({
            'success': True,
            'message': 'Practice task completed successfully',
            'task_id': task_id,
            'task_submission_id': submission.id,
            'next_task_id': next_task_id,
            'is_locked': False if next_task_id else True,
            'progress': {
                'completed': enrollment.practice_tasks_completed,
                'total': len(materials),
                'percentage': int((enrollment.practice_tasks_completed / len(materials)) * 100) if materials else 0,
            }
        })
    except CourseMaterial.DoesNotExist:
        return JsonResponse({'error': 'Practice task not found'}, status=404)
    except Exception as e:
        logger.error(f"Error completing practice task: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_course_assessment(request, course_id):
    """GET - Return assessment payload for a course."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username') or request.headers.get('X-Username')
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        course = Course.objects.get(id=course_id)

        assessment = {
            'course_id': course_id,
            'course_title': course.title,
            'title': f'{course.title} - Final Assessment',
            'duration_minutes': 30,
            'total_questions': 10,
            'passing_score': 70,
            'questions': [
                {
                    'id': 1,
                    'type': 'multiple_choice',
                    'question': f'What is the primary goal of {course.title}?',
                    'options': [
                        'Option A - Learn fundamentals',
                        'Option B - Master advanced concepts',
                        'Option C - Build real-world projects',
                        'Option D - All of the above'
                    ],
                    'correct_answer': 3,
                },
                {
                    'id': 2,
                    'type': 'coding',
                    'question': 'Implement a solution for a given problem',
                    'problem_description': f'Solve a {course.title} problem',
                    'starter_code': f'# Solve this {course.title} problem\ndef solution():\n    pass',
                    'expected_output': 'Complete solution',
                },
                {
                    'id': 3,
                    'type': 'scenario',
                    'question': 'How would you handle this interview scenario?',
                    'scenario': 'A client asks you to implement a feature that would take 2 weeks in 2 days. What do you do?',
                    'guidance_points': [
                        'Assess the requirements',
                        'Communicate realistic timeline',
                        'Prioritize MVP approach',
                        'Set expectations',
                    ],
                }
            ],
            'requirements': {
                'is_mandatory': True,
                'must_complete_before_certificate': True,
                'includes_coding_challenge': True,
                'includes_interview_questions': True,
            },
        }

        return JsonResponse({
            'success': True,
            'assessment': assessment,
            'redirect_to': f'/assessment/{course_id}',
            'username': user.username,
        })
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting assessment: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
