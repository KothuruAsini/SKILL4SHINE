"""
Interview Score API Views
Provides summary analytics and score insights
"""

import json
import logging
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model
from django.db.models import Avg
from .models import Interview, InterviewAnalytics, InterviewQuestion

User = get_user_model()
logger = logging.getLogger(__name__)


def _safe_avg(values):
    if not values:
        return 0
    return round(sum(values) / len(values), 2)


def _get_completion_rate(interview):
    questions = InterviewQuestion.objects.filter(interview=interview)
    total = questions.count()
    if total == 0:
        return 0
    answered = questions.filter(answer_text__isnull=False).exclude(answer_text='').count()
    return round((answered / total) * 100)


def _get_depth_score(interview):
    questions = InterviewQuestion.objects.filter(interview=interview)
    if not questions.exists():
        return 0

    lengths = []
    for q in questions:
        text = (q.answer_text or "")
        code = (q.code_solution or "")
        word_count = len(text.split()) + len(code.split())
        if word_count > 0:
            lengths.append(word_count)

    if not lengths:
        return 0

    avg_words = sum(lengths) / len(lengths)
    if avg_words >= 80:
        return 90
    if avg_words >= 50:
        return 80
    if avg_words >= 30:
        return 70
    if avg_words >= 15:
        return 60
    if avg_words >= 5:
        return 50
    return 35


@csrf_exempt
def get_interview_score_summary(request):
    """Return interview score analytics for a user"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = User.objects.get(username=username)

        analytics, _ = InterviewAnalytics.objects.get_or_create(user=user)
        analytics.update_stats()

        interviews = Interview.objects.filter(user=user, completed_at__isnull=False).order_by('-completed_at')
        recent = interviews[:12]

        recent_items = []
        score_trend = []
        completion_rates = []
        depth_scores = []
        violation_penalties = []

        for interview in recent:
            completion_rate = _get_completion_rate(interview)
            depth_score = _get_depth_score(interview)
            violation_penalty = (interview.violations_count or 0) * 5

            completion_rates.append(completion_rate)
            depth_scores.append(depth_score)
            violation_penalties.append(violation_penalty)

            recent_items.append({
                'id': interview.id,
                'interview_type': interview.interview_type,
                'difficulty': interview.difficulty,
                'job_role': interview.job_role,
                'domain': interview.domain or 'General',
                'score': interview.score or 0,
                'recommendation': interview.recommendation or 'not_evaluated',
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'time_taken_seconds': interview.time_taken_seconds or 0,
                'completion_rate': completion_rate,
                'depth_score': depth_score,
                'violation_penalty': violation_penalty,
                'violations': interview.violations_count or 0,
            })

            score_trend.append({
                'date': interview.completed_at.strftime('%Y-%m-%d') if interview.completed_at else '',
                'score': interview.score or 0,
            })

        summary = {
            'total_interviews': analytics.total_interviews,
            'average_score': round(analytics.average_score, 2),
            'best_score': analytics.best_score,
            'worst_score': analytics.worst_score,
            'improvement_trend': round(analytics.improvement_trend, 2),
            'total_time_spent_minutes': analytics.total_time_spent,
            'average_interview_duration': round(analytics.average_interview_duration, 2),
            'total_violations': analytics.total_violations,
            'proctoring_alerts_count': analytics.proctoring_alerts_count,
            'completion_rate_avg': _safe_avg(completion_rates),
            'depth_score_avg': _safe_avg(depth_scores),
            'violation_penalty_avg': _safe_avg(violation_penalties),
            'by_type': {
                'technical': analytics.technical_interviews,
                'behavioral': analytics.behavioral_interviews,
                'communication': analytics.communication_interviews,
                'system_design': analytics.system_design_interviews,
            },
            'by_difficulty_avg': {
                'beginner': round(analytics.beginner_avg_score, 2),
                'intermediate': round(analytics.intermediate_avg_score, 2),
                'hard': round(analytics.hard_avg_score, 2),
                'expert': round(analytics.expert_avg_score, 2),
            }
        }

        return JsonResponse({
            'success': True,
            'summary': summary,
            'recent_interviews': recent_items,
            'score_trend': list(reversed(score_trend)),
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting interview score summary: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_daily_performance(request):
    """Return day-wise performance data for the analytics chart
    Groups interview scores by date, calculates average per day, last 30 days."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username')
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = User.objects.get(username=username)

        # Fetch all completed interviews, most recent first
        interviews = Interview.objects.filter(
            user=user, 
            completed_at__isnull=False,
            score__isnull=False
        ).order_by('-completed_at')

        # Group by day and calculate average score
        daily_data = {}
        for interview in interviews:
            date_key = interview.completed_at.strftime('%Y-%m-%d')
            if date_key not in daily_data:
                daily_data[date_key] = {
                    'scores': [],
                    'attempts': 0,
                    'date_obj': interview.completed_at
                }
            daily_data[date_key]['scores'].append(interview.score)
            daily_data[date_key]['attempts'] += 1

        # Calculate daily averages and format for chart
        result = []
        for date_str in sorted(daily_data.keys()):
            entry = daily_data[date_str]
            avg_score = round(sum(entry['scores']) / len(entry['scores']))
            date_obj = entry['date_obj']
            
            result.append({
                'isoDate': date_str,
                'day': date_obj.strftime('%a'),  # Mon, Tue, etc.
                'fullDate': date_obj.strftime('%b %d'),  # Jan 15, etc.
                'score': avg_score,
                'attempts': entry['attempts'],
                'performanceLabel': _get_performance_label(avg_score),
                'barColor': _get_performance_color(avg_score)
            })

        # Sort by date and limit to last 30 days (or all if fewer)
        result = sorted(result, key=lambda x: x['isoDate'])
        result = result[-30:]  # Last 30 days

        return JsonResponse({
            'success': True,
            'daily_performance': result,
            'total_interviews': len(interviews),
            'date_range': {
                'start': result[0]['fullDate'] if result else '',
                'end': result[-1]['fullDate'] if result else ''
            }
        })

    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting daily performance: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


def _get_performance_label(score):
    """Return performance label based on score"""
    if score >= 85:
        return "Excellent"
    elif score >= 70:
        return "Good"
    elif score >= 55:
        return "Average"
    return "Needs Work"


def _get_performance_color(score):
    """Return color code for performance bar"""
    if score >= 85:
        return "#4f46e5"  # Indigo - Excellent
    elif score >= 70:
        return "#0891b2"  # Cyan - Good
    elif score >= 55:
        return "#f59e0b"  # Amber - Average
    return "#f43f5e"  # Rose - Needs Work
