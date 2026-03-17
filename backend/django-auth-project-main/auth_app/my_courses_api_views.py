"""
My Courses API Views
Handles enrollments and progress tracking
"""

import json
import logging
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model
from django.utils import timezone
from .models import (
    Course,
    CourseEnrollment,
    CourseMaterial,
    CourseLessonProgress,
    CoursePracticeTaskSubmission,
)

User = get_user_model()
logger = logging.getLogger(__name__)


def _resolve_user(username=None, user_id=None, email=None):
    """Resolve user by username, user_id, or email."""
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
    return f'Module {material.order or material.id}'


def _build_practice_task(material):
    title = _get_material_title(material)
    if material.material_type == 'video' and material.video:
        key_topics = material.video.key_topics or []
        description = (
            f"Watch '{title}' and summarize these topics: {', '.join(key_topics)}"
            if key_topics else
            f"Watch '{title}' and document the three main takeaways."
        )
        task_type = 'exercise'
        task_data = {
            'material_type': 'video',
            'video_url': material.video.video_url,
            'duration_minutes': material.video.duration_minutes,
            'key_topics': key_topics,
        }
    else:
        description = f"Apply the concept from '{title}' to one interview scenario and explain your approach."
        task_type = 'coding'
        task_data = {
            'material_type': 'concept',
            'code_example': material.concept.code_example if material.concept else '',
            'real_world_examples': material.concept.real_world_examples if material.concept else [],
        }

    return {
        'id': material.id,
        'title': f'Practice: {title}',
        'description': description,
        'task_type': task_type,
        'task_data': task_data,
    }


def _update_enrollment_from_material_progress(enrollment, current_material=None):
    total_materials = CourseMaterial.objects.filter(course=enrollment.course).count()
    completed_materials = CourseLessonProgress.objects.filter(
        enrollment=enrollment,
        material__course=enrollment.course,
        is_completed=True,
    ).count()

    enrollment.progress_percent = int((completed_materials / total_materials) * 100) if total_materials else 0
    if current_material:
        enrollment.last_lesson = _get_material_title(current_material)

    if enrollment.progress_percent >= 100:
        enrollment.status = 'completed'
        if not enrollment.completed_at:
            enrollment.completed_at = timezone.now()
    elif enrollment.progress_percent > 0:
        enrollment.status = 'in_progress'
        enrollment.completed_at = None
    else:
        enrollment.status = 'enrolled'
        enrollment.completed_at = None

    enrollment.save(update_fields=['progress_percent', 'last_lesson', 'status', 'completed_at', 'updated_at'])
    return enrollment


def _serialize_modules(course, enrollment):
    materials = list(
        CourseMaterial.objects.filter(course=course)
        .select_related('video', 'concept')
        .order_by('order', 'id')
    )
    progress_map = {
        progress.material_id: progress
        for progress in CourseLessonProgress.objects.filter(
            enrollment=enrollment,
            material__course=course,
        )
    }
    practice_map = {
        submission.material_id: submission
        for submission in CoursePracticeTaskSubmission.objects.filter(
            enrollment=enrollment,
            material__course=course,
        )
    }

    modules = []
    previous_completed = True

    for index, material in enumerate(materials, start=1):
        progress = progress_map.get(material.id)
        is_completed = bool(progress and progress.is_completed)
        is_locked = not (index == 1 or is_completed or previous_completed)
        practice_submission = practice_map.get(material.id)
        practice_task = _build_practice_task(material)
        practice_task['is_completed'] = bool(practice_submission)
        practice_task['completed_at'] = (
            practice_submission.completed_at.isoformat() if practice_submission else None
        )

        content_data = {
            'material_id': material.id,
            'material_type': material.material_type,
            'title': _get_material_title(material),
            'description': (
                material.video.description if material.material_type == 'video' and material.video else
                material.concept.description if material.material_type == 'concept' and material.concept else ''
            ),
            'duration_minutes': (
                material.video.duration_minutes if material.material_type == 'video' and material.video else 5
            ),
        }

        modules.append({
            'id': material.id,
            'title': content_data['title'],
            'description': content_data['description'],
            'order': index,
            'content_type': 'video' if material.material_type == 'video' else 'text',
            'content_data': content_data,
            'is_locked': is_locked,
            'is_completed': is_completed,
            'completed_at': progress.completed_at.isoformat() if progress and progress.completed_at else None,
            'practice_task': practice_task,
        })

        previous_completed = is_completed

    return modules


@csrf_exempt
def get_my_courses(request):
    """Get enrolled courses for a user"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = _resolve_user(username=username)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        enrollments = CourseEnrollment.objects.filter(user=user).select_related('course')

        items = []
        for enrollment in enrollments:
            course = enrollment.course
            items.append({
                'id': enrollment.id,
                'course_id': course.id,
                'title': course.title,
                'role': course.role,
                'topic': course.topic,
                'difficulty': course.difficulty,
                'description': course.description,
                'duration_hours': course.duration_hours,
                'lesson_count': course.lesson_count,
                'tags': course.tags or [],
                'status': enrollment.status,
                'progress_percent': enrollment.progress_percent,
                'practice_tasks_completed': enrollment.practice_tasks_completed,
                'last_lesson': enrollment.last_lesson,
                'updated_at': enrollment.updated_at.isoformat(),
                'started_at': enrollment.started_at.isoformat(),
            })

        summary = {
            'enrolled': len(items),
            'in_progress': len([item for item in items if item['status'] == 'in_progress']),
            'completed': len([item for item in items if item['status'] == 'completed']),
            'total_practice_tasks': sum(item['practice_tasks_completed'] for item in items),
        }

        return JsonResponse({
            'success': True,
            'courses': items,
            'total': len(items),
            'summary': summary,
        })
    except Exception as e:
        logger.error(f"Error getting my courses: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_course_modules(request, course_id):
    """Get structured modules for a course enrollment using existing course materials."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        user_id = request.GET.get('user_id') or request.GET.get('userId')
        email = request.GET.get('email')

        if not any([username, user_id, email]):
            return JsonResponse({'error': 'username, user_id, or email is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)

        course = Course.objects.get(id=course_id)
        enrollment, _ = CourseEnrollment.objects.get_or_create(
            user=user,
            course=course,
            defaults={'status': 'enrolled', 'progress_percent': 0}
        )

        modules = _serialize_modules(course, enrollment)

        return JsonResponse({
            'success': True,
            'modules': modules,
            'course': {
                'id': course.id,
                'title': course.title,
                'description': course.description,
                'enrollment_id': enrollment.id,
                'progress_percent': enrollment.progress_percent,
            }
        })
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting course modules: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def update_module_progress(request):
    """Update completion state for a material-backed course module."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')
        course_id = data.get('course_id') or data.get('courseId')
        enrollment_id = data.get('enrollment_id') or data.get('enrollmentId')
        module_id = data.get('module_id') or data.get('moduleId')
        is_completed = data.get('is_completed', True)
        time_spent_seconds = int(data.get('time_spent_seconds') or 300)

        if not module_id:
            return JsonResponse({'error': 'Module ID is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)

        if enrollment_id:
            enrollment = CourseEnrollment.objects.get(id=enrollment_id, user=user)
        elif course_id:
            enrollment = CourseEnrollment.objects.get(user=user, course_id=course_id)
        else:
            return JsonResponse({'error': 'course_id or enrollment_id is required'}, status=400)

        material = CourseMaterial.objects.select_related('course').get(id=module_id, course=enrollment.course)
        progress, _ = CourseLessonProgress.objects.get_or_create(
            enrollment=enrollment,
            material=material,
        )

        progress.is_completed = bool(is_completed)
        progress.completed_at = timezone.now() if is_completed else None
        progress.time_spent_seconds = max(progress.time_spent_seconds, time_spent_seconds)
        if is_completed:
            progress.video_progress_percent = 100
        progress.save()

        enrollment = _update_enrollment_from_material_progress(enrollment, material)

        return JsonResponse({
            'success': True,
            'message': 'Module progress updated',
            'progress_percent': enrollment.progress_percent,
            'status': enrollment.status,
        })
    except CourseEnrollment.DoesNotExist:
        return JsonResponse({'error': 'Enrollment not found'}, status=404)
    except CourseMaterial.DoesNotExist:
        return JsonResponse({'error': 'Module not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error updating module progress: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def submit_practice_task(request):
    """Persist a practice-task submission for a module-backed material."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')
        course_id = data.get('course_id') or data.get('courseId')
        enrollment_id = data.get('enrollment_id') or data.get('enrollmentId')
        module_id = data.get('module_id') or data.get('moduleId')
        task_submission = data.get('task_submission') or {}

        if not module_id:
            return JsonResponse({'error': 'Module ID is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)

        if enrollment_id:
            enrollment = CourseEnrollment.objects.get(id=enrollment_id, user=user)
        elif course_id:
            enrollment = CourseEnrollment.objects.get(user=user, course_id=course_id)
        else:
            return JsonResponse({'error': 'course_id or enrollment_id is required'}, status=400)

        material = CourseMaterial.objects.select_related('course').get(id=module_id, course=enrollment.course)
        submission, created = CoursePracticeTaskSubmission.objects.update_or_create(
            enrollment=enrollment,
            material=material,
            defaults={'submission_data': task_submission},
        )

        if created:
            enrollment.practice_tasks_completed += 1

        progress, _ = CourseLessonProgress.objects.get_or_create(
            enrollment=enrollment,
            material=material,
        )
        if not progress.is_completed:
            progress.is_completed = True
            progress.completed_at = timezone.now()
            progress.video_progress_percent = 100
            progress.save()

        enrollment = _update_enrollment_from_material_progress(enrollment, material)
        if created:
            enrollment.save(update_fields=['practice_tasks_completed', 'updated_at'])

        materials = list(CourseMaterial.objects.filter(course=enrollment.course).order_by('order', 'id'))
        next_material = None
        for index, candidate in enumerate(materials):
            if candidate.id == material.id and index < len(materials) - 1:
                next_material = materials[index + 1]
                break

        return JsonResponse({
            'success': True,
            'message': 'Practice task submitted successfully',
            'progress_percent': enrollment.progress_percent,
            'practice_tasks_completed': enrollment.practice_tasks_completed,
            'task_submission_id': submission.id,
            'next_module': {
                'id': next_material.id,
                'title': _get_material_title(next_material),
                'is_locked': False,
            } if next_material else None,
        })
    except CourseEnrollment.DoesNotExist:
        return JsonResponse({'error': 'Enrollment not found'}, status=404)
    except CourseMaterial.DoesNotExist:
        return JsonResponse({'error': 'Module not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error submitting practice task: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def enroll_in_course(request):
    """Enroll a user in a course"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')
        course_id = data.get('course_id') or data.get('courseId')

        if not any([username, user_id, email]):
            return JsonResponse({'error': 'username, user_id, or email is required'}, status=400)
        if not course_id:
            return JsonResponse({'error': 'Course ID is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'error': 'User not found'}, status=404)
        course = Course.objects.get(id=course_id)

        enrollment, created = CourseEnrollment.objects.get_or_create(
            user=user,
            course=course,
            defaults={'status': 'enrolled', 'progress_percent': 0}
        )

        if not created:
            return JsonResponse({'success': True, 'message': 'Already enrolled'})

        return JsonResponse({
            'success': True,
            'message': 'Enrolled successfully',
            'enrollmentId': enrollment.id,
            'courseId': course.id
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Course.DoesNotExist:
        return JsonResponse({'error': 'Course not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error enrolling in course: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def enroll_in_catalog_course(request, course_id):
    """Enroll endpoint used by All Courses page: /api/courses/<course_id>/enroll/."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')

        if not any([username, user_id, email]):
            return JsonResponse({'status': 'error', 'message': 'username, user_id, or email is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'status': 'error', 'message': 'User not found'}, status=404)

        course = Course.objects.get(id=course_id)
        enrollment, created = CourseEnrollment.objects.get_or_create(
            user=user,
            course=course,
            defaults={'status': 'enrolled', 'progress_percent': 0}
        )

        return JsonResponse({
            'status': 'success',
            'enrolled': True,
            'created': created,
            'course_id': course.id,
            'enrollment_id': enrollment.id,
            'message': 'Enrolled successfully' if created else 'Already enrolled',
        })
    except Course.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Course not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error enrolling from catalog: {str(e)}")
        return JsonResponse({'status': 'error', 'message': str(e)}, status=500)


@csrf_exempt
def unenroll_from_course(request, course_id):
    """Unenroll endpoint used by My Courses page: /api/my-courses/<course_id>/unenroll/."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username') or request.GET.get('username')
        user_id = data.get('user_id') or data.get('userId')
        email = data.get('email')

        if not any([username, user_id, email]):
            return JsonResponse({'success': False, 'message': 'username, user_id, or email is required'}, status=400)

        user = _resolve_user(username=username, user_id=user_id, email=email)
        if not user:
            return JsonResponse({'success': False, 'message': 'User not found'}, status=404)

        enrollment = CourseEnrollment.objects.filter(user=user, course_id=course_id).first()
        if not enrollment:
            return JsonResponse({'success': False, 'message': 'Enrollment not found'}, status=404)

        enrollment.delete()
        return JsonResponse({'success': True, 'message': 'Unenrolled successfully', 'courseId': course_id})
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error unenrolling from course: {str(e)}")
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
def update_course_progress(request):
    """Update progress for a course enrollment"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        username = data.get('username')
        enrollment_id = data.get('enrollmentId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not enrollment_id:
            return JsonResponse({'error': 'Enrollment ID is required'}, status=400)

        user = User.objects.get(username=username)
        enrollment = CourseEnrollment.objects.get(id=enrollment_id, user=user)

        progress = data.get('progressPercent')
        last_lesson = data.get('lastLesson')

        if progress is not None:
            enrollment.progress_percent = max(0, min(int(progress), 100))
        if last_lesson is not None:
            enrollment.last_lesson = last_lesson

        if enrollment.progress_percent >= 100:
            enrollment.status = 'completed'
            enrollment.completed_at = timezone.now()
        elif enrollment.progress_percent > 0:
            enrollment.status = 'in_progress'

        enrollment.save()

        return JsonResponse({
            'success': True,
            'message': 'Progress updated',
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except CourseEnrollment.DoesNotExist:
        return JsonResponse({'error': 'Enrollment not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error updating course progress: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
