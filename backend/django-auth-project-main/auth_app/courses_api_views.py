"""
Courses API Views - Structured Learning Hub
Provides comprehensive course library with videos, concepts, and guided learning paths
"""

import logging
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from .models import (
    CourseDomain, Course, CourseVideo, TheoryConcept, 
    CourseMaterial, CourseEnrollment, CourseLessonProgress
)
from django.db import models

logger = logging.getLogger(__name__)
User = get_user_model()


@csrf_exempt
@require_http_methods(["GET"])
def get_course_domains(request):
    """
    Get all course domains for filtering
    GET /auth/api/courses/domains/
    """
    try:
        domains = CourseDomain.objects.all().values(
            'id', 'name', 'slug', 'description', 'icon', 'color', 'order'
        ).order_by('order')
        
        return JsonResponse({
            'status': 'success',
            'data': list(domains)
        })
    except Exception as e:
        logger.error(f"Error fetching domains: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_all_courses(request):
    """
    Get all courses with filters
    GET /auth/api/courses/?difficulty=beginner&domain=data-structures&search=array
    """
    try:
        courses_qs = Course.objects.all().select_related('domain')
        
        # Filter by difficulty
        difficulty = request.GET.get('difficulty')
        if difficulty:
            courses_qs = courses_qs.filter(difficulty=difficulty)
        
        # Filter by domain
        domain_slug = request.GET.get('domain')
        if domain_slug:
            courses_qs = courses_qs.filter(domain__slug=domain_slug)
        
        # Search in title, description, topic
        search = request.GET.get('search', '').lower()
        if search:
            courses_qs = courses_qs.filter(
                Q(title__icontains=search) | 
                Q(description__icontains=search) |
                Q(topic__icontains=search)
            )
        
        # Build response data
        courses_data = []
        for course in courses_qs.order_by('-created_at'):
            course_dict = {
                'id': course.id,
                'title': course.title,
                'role': course.role,
                'topic': course.topic,
                'difficulty': course.difficulty,
                'description': course.description[:200],  # Truncate for list view
                'duration_hours': course.duration_hours,
                'lesson_count': course.lesson_count,
                'domain': {
                    'id': course.domain.id,
                    'name': course.domain.name,
                    'slug': course.domain.slug,
                    'color': course.domain.color,
                    'icon': course.domain.icon
                } if course.domain else None,
                'materials_count': course.materials.count(),
                'video_count': course.materials.filter(material_type='video').count(),
                'concept_count': course.materials.filter(material_type='concept').count(),
                'created_at': course.created_at.isoformat(),
            }
            courses_data.append(course_dict)
        
        return JsonResponse({
            'status': 'success',
            'data': courses_data,
            'count': len(courses_data)
        })
    except Exception as e:
        logger.error(f"Error fetching courses: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_course_detail(request, course_id):
    """
    Get detailed course information with all materials
    GET /auth/api/courses/{id}/detail/
    """
    try:
        course = get_object_or_404(Course, id=course_id)
        
        # Get all materials for the course
        materials = course.materials.all().order_by('order')
        
        materials_data = []
        for material in materials:
            if material.material_type == 'video':
                material_dict = {
                    'id': material.id,
                    'type': 'video',
                    'order': material.order,
                    'title': material.video.title,
                    'description': material.video.description,
                    'duration_minutes': material.video.duration_minutes,
                    'difficulty': material.video.difficulty,
                    'video_url': material.video.video_url,
                    'thumbnail_url': material.video.thumbnail_url,
                    'key_topics': material.video.key_topics,
                    'views_count': material.video.views_count,
                }
            else:  # concept
                material_dict = {
                    'id': material.id,
                    'type': 'concept',
                    'order': material.order,
                    'title': material.concept.title,
                    'description': material.concept.description,
                    'detailed_explanation': material.concept.detailed_explanation,
                    'domain': material.concept.domain,
                    'topic': material.concept.topic,
                    'difficulty': material.concept.difficulty,
                    'code_example': material.concept.code_example,
                    'visual_diagram_url': material.concept.visual_diagram_url,
                    'real_world_examples': material.concept.real_world_examples,
                    'prerequisites': material.concept.prerequisites,
                    'related_concepts': material.concept.related_concepts,
                    'importance_score': material.concept.importance_score,
                }
            materials_data.append(material_dict)
        
        course_dict = {
            'id': course.id,
            'title': course.title,
            'role': course.role,
            'topic': course.topic,
            'difficulty': course.difficulty,
            'description': course.description,
            'duration_hours': course.duration_hours,
            'lesson_count': course.lesson_count,
            'domain': {
                'id': course.domain.id,
                'name': course.domain.name,
                'slug': course.domain.slug,
                'color': course.domain.color,
                'icon': course.domain.icon
            } if course.domain else None,
            'materials': materials_data,
            'materials_count': len(materials_data),
            'video_count': sum(1 for m in materials_data if m['type'] == 'video'),
            'concept_count': sum(1 for m in materials_data if m['type'] == 'concept'),
            'created_at': course.created_at.isoformat(),
        }
        
        return JsonResponse({
            'status': 'success',
            'data': course_dict
        })
    except Course.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Course not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error fetching course detail: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_all_videos(request):
    """
    Get all videos with optional filters
    GET /auth/api/courses/videos/?difficulty=intermediate&search=array
    """
    try:
        videos_qs = CourseVideo.objects.all()
        
        # Filter by difficulty
        difficulty = request.GET.get('difficulty')
        if difficulty:
            videos_qs = videos_qs.filter(difficulty=difficulty)
        
        # Search by title or description
        search = request.GET.get('search', '').lower()
        if search:
            videos_qs = videos_qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        videos_list = []
        for video in videos_qs.order_by('-created_at'):
            videos_list.append({
                'id': video.id,
                'title': video.title,
                'description': video.description[:150],
                'duration_minutes': video.duration_minutes,
                'difficulty': video.difficulty,
                'thumbnail_url': video.thumbnail_url,
                'key_topics': video.key_topics,
                'views_count': video.views_count,
                'created_at': video.created_at.isoformat(),
            })
        
        return JsonResponse({
            'status': 'success',
            'data': videos_list,
            'count': len(videos_list)
        })
    except Exception as e:
        logger.error(f"Error fetching videos: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_video_detail(request, video_id):
    """
    Get detailed video information
    GET /auth/api/courses/videos/{id}/
    """
    try:
        video = get_object_or_404(CourseVideo, id=video_id)
        
        video_dict = {
            'id': video.id,
            'title': video.title,
            'description': video.description,
            'video_url': video.video_url,
            'duration_minutes': video.duration_minutes,
            'thumbnail_url': video.thumbnail_url,
            'transcript': video.transcript,
            'key_topics': video.key_topics,
            'difficulty': video.difficulty,
            'views_count': video.views_count,
            'created_at': video.created_at.isoformat(),
        }
        
        # Increment view count
        video.views_count += 1
        video.save(update_fields=['views_count'])
        
        return JsonResponse({
            'status': 'success',
            'data': video_dict
        })
    except CourseVideo.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Video not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error fetching video detail: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_all_concepts(request):
    """
    Get all concepts with optional filters
    GET /auth/api/courses/concepts/?domain=Algorithms&difficulty=hard
    """
    try:
        concepts_qs = TheoryConcept.objects.all()
        
        # Filter by domain
        domain = request.GET.get('domain')
        if domain:
            concepts_qs = concepts_qs.filter(domain=domain)
        
        # Filter by difficulty
        difficulty = request.GET.get('difficulty')
        if difficulty:
            concepts_qs = concepts_qs.filter(difficulty=difficulty)
        
        # Filter by topic
        topic = request.GET.get('topic')
        if topic:
            concepts_qs = concepts_qs.filter(topic=topic)
        
        # Search
        search = request.GET.get('search', '').lower()
        if search:
            concepts_qs = concepts_qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        concepts_list = []
        for concept in concepts_qs.order_by('domain', 'topic'):
            concepts_list.append({
                'id': concept.id,
                'title': concept.title,
                'description': concept.description[:150],
                'domain': concept.domain,
                'topic': concept.topic,
                'difficulty': concept.difficulty,
                'importance_score': concept.importance_score,
                'created_at': concept.created_at.isoformat(),
            })
        
        return JsonResponse({
            'status': 'success',
            'data': concepts_list,
            'count': len(concepts_list)
        })
    except Exception as e:
        logger.error(f"Error fetching concepts: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_concept_detail(request, concept_id):
    """
    Get detailed concept information
    GET /auth/api/courses/concepts/{id}/
    """
    try:
        concept = get_object_or_404(TheoryConcept, id=concept_id)
        
        concept_dict = {
            'id': concept.id,
            'title': concept.title,
            'description': concept.description,
            'detailed_explanation': concept.detailed_explanation,
            'domain': concept.domain,
            'topic': concept.topic,
            'difficulty': concept.difficulty,
            'code_example': concept.code_example,
            'visual_diagram_url': concept.visual_diagram_url,
            'real_world_examples': concept.real_world_examples,
            'prerequisites': concept.prerequisites,
            'related_concepts': concept.related_concepts,
            'importance_score': concept.importance_score,
            'created_at': concept.created_at.isoformat(),
        }
        
        return JsonResponse({
            'status': 'success',
            'data': concept_dict
        })
    except TheoryConcept.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Concept not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error fetching concept detail: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)


@csrf_exempt
@require_http_methods(["GET"])
def get_learning_path(request, course_id):
    """
    Get complete learning path with progress
    GET /auth/api/courses/{id}/learning-path/
    """
    try:
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return JsonResponse({
                'status': 'error',
                'message': 'Authentication required'
            }, status=401)
        
        course = get_object_or_404(Course, id=course_id)
        
        # Check enrollment
        enrollment = CourseEnrollment.objects.filter(
            user=request.user, course=course
        ).first()
        
        # Get all materials
        materials = course.materials.all().order_by('order')
        
        learning_path = []
        for material in materials:
            progress = None
            if enrollment:
                progress = CourseLessonProgress.objects.filter(
                    enrollment=enrollment,
                    material=material
                ).first()
            
            if material.material_type == 'video':
                item = {
                    'id': material.id,
                    'order': material.order,
                    'type': 'video',
                    'title': material.video.title,
                    'duration': material.video.duration_minutes,
                    'difficulty': material.video.difficulty,
                    'completed': progress.is_completed if progress else False,
                    'progress': progress.video_progress_percent if progress else 0,
                    'time_spent': progress.time_spent_seconds if progress else 0,
                }
            else:
                item = {
                    'id': material.id,
                    'order': material.order,
                    'type': 'concept',
                    'title': material.concept.title,
                    'difficulty': material.concept.difficulty,
                    'importance': material.concept.importance_score,
                    'completed': progress.is_completed if progress else False,
                    'time_spent': progress.time_spent_seconds if progress else 0,
                }
            
            learning_path.append(item)
        
        # Calculate overall progress
        total_items = len(learning_path)
        completed_items = sum(1 for item in learning_path if item['completed'])
        overall_progress = int((completed_items / total_items * 100) if total_items > 0 else 0)
        
        return JsonResponse({
            'status': 'success',
            'data': {
                'course': {
                    'id': course.id,
                    'title': course.title,
                    'description': course.description,
                },
                'enrollment': {
                    'enrolled': enrollment is not None,
                    'status': enrollment.status if enrollment else None,
                    'progress': enrollment.progress_percent if enrollment else 0,
                    'started_at': enrollment.started_at.isoformat() if enrollment else None,
                },
                'learning_path': learning_path,
                'overall_progress': overall_progress,
                'total_items': total_items,
                'completed_items': completed_items,
            }
        })
    except Course.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Course not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error fetching learning path: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=400)
