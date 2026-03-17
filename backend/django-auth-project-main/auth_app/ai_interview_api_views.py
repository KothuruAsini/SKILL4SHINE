"""
AI Interview Platform API Views
Handles AI-powered interview functionality including evaluation and proctoring
"""

import json
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from .models import Interview, ProctoringAlert, InterviewQuestion
from .nlp_evaluator import NLPEvaluator
import logging

User = get_user_model()
logger = logging.getLogger(__name__)


@csrf_exempt
def evaluate_response(request):
    """Evaluate candidate response using NLP/ML models"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        question = data.get('question', '')
        answer = data.get('answer', '')
        key_concepts = data.get('key_concepts', [])

        # Use NLP evaluator
        evaluator = NLPEvaluator()
        score = evaluator.evaluate_response(question, answer, key_concepts)

        return JsonResponse({
            'success': True,
            'score': score,
            'evaluation': {
                'semantic_similarity': score,
                'key_concepts_matched': len([c for c in key_concepts if c.lower() in answer.lower()]),
                'relevance_score': score
            }
        })
    except Exception as e:
        logger.error(f"Error evaluating response: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def save_ai_interview_results(request):
    """Save AI interview results with detailed evaluation"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        interview_id = data.get('interviewId')

        interview = Interview.objects.get(id=interview_id)
        interview.score = data.get('totalScore', 0)
        interview.recommendation = data.get('recommendation', 'pending')
        interview.feedback = json.dumps(data.get('evaluationResults', {}))
        interview.completed_at = timezone.now()
        interview.violations_count = data.get('violations', 0)
        interview.save()

        # Save individual question scores
        for q_id, score in data.get('questionScores', {}).items():
            try:
                question = InterviewQuestion.objects.get(
                    interview=interview,
                    question_number=int(q_id)
                )
                question.answer_score = score
                question.save()
            except InterviewQuestion.DoesNotExist:
                continue

        return JsonResponse({
            'success': True,
            'message': 'AI interview results saved successfully'
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error saving AI interview results: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def proctoring_alert(request):
    """Record proctoring alert for AI interview"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        interview_id = data.get('interview_id')
        alert_type = data.get('alert_type')
        severity = data.get('severity', 'medium')
        metadata = data.get('metadata', {})

        interview = Interview.objects.get(id=interview_id)

        alert = ProctoringAlert.objects.create(
            interview=interview,
            alert_type=alert_type,
            severity=severity,
            message=f"AI Proctoring: {alert_type}",
            confidence_score=float(metadata.get('confidence', 0.5)),
            metadata=metadata
        )

        # Increment violations
        interview.violations_count += 1
        interview.save()

        return JsonResponse({
            'success': True,
            'alert_id': alert.id,
            'violations_count': interview.violations_count
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error recording proctoring alert: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
