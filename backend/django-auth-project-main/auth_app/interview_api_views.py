import json
import os
import requests
from datetime import datetime
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.db.models import Q, Avg, Count
from .models import Interview, ProctoringAlert, InterviewQuestion, InterviewAnalytics, SystemCheck
import logging

User = get_user_model()
logger = logging.getLogger(__name__)


# Helper Functions
def get_user_from_token(token):
    """
    Attempt to get user from token. 
    Returns None if token is invalid.
    Note: This is a placeholder since the system doesn't have JWT tokens yet.
    Can be enhanced with JWT parsing later.
    """
    if not token:
        return None
    try:
        # Placeholder: In a real JWT system, you would decode the token here
        # For now, return None to indicate no valid token
        # This function can be enhanced later with actual JWT decoding:
        # import jwt
        # payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
        # return User.objects.get(id=payload['user_id'])
        return None
    except Exception as e:
        logger.error(f"Error decoding token: {str(e)}")
        return None


# Interview Session Management APIs

@csrf_exempt
def start_interview(request):
    """Start a new interview session"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        user = User.objects.get(username=data.get('username'))
        
        interview = Interview.objects.create(
            user=user,
            interview_type=data.get('interview_type', 'technical'),
            difficulty=data.get('difficulty', 'beginner'),
            mode=data.get('mode', 'free'),
            job_role=data.get('job_role', 'Software Engineer'),
            domain=data.get('domain', 'General'),
            duration_minutes=int(data.get('duration_minutes', 30)),
            started_at=timezone.now(),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            ip_address=get_client_ip(request)
        )
        
        return JsonResponse({
            'success': True,
            'interview_id': interview.id,
            'message': 'Interview started successfully'
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error starting interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def save_question_answer(request):
    """Save answer for a specific question"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        interview_id = data.get('interview_id')
        question_num = data.get('question_number')
        answer_text = data.get('answer', '')
        code_solution = data.get('code', '')
        
        interview = Interview.objects.get(id=interview_id)
        
        question, created = InterviewQuestion.objects.get_or_create(
            interview=interview,
            question_number=question_num,
            defaults={
                'question_text': data.get('question_text', ''),
                'question_type': data.get('question_type', 'text')
            }
        )
        
        question.answer_text = answer_text
        question.code_solution = code_solution
        question.answered_at = timezone.now()
        question.time_spent_seconds = data.get('time_spent', 0)
        question.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Answer saved successfully',
            'question_id': question.id
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error saving answer: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def end_interview(request):
    """End interview and calculate score"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        interview_id = data.get('interview_id')
        
        interview = Interview.objects.get(id=interview_id)
        interview.completed_at = timezone.now()
        
        # Calculate time taken
        time_diff = interview.completed_at - interview.started_at
        interview.time_taken_seconds = int(time_diff.total_seconds())
        
        # Calculate score based on answers and proctoring alerts
        score = calculate_interview_score(interview)
        interview.score = score
        
        # Generate recommendation based on score
        interview.recommendation = get_recommendation(score)
        
        # Generate feedback
        feedback_text = generate_feedback(interview, score)
        interview.feedback = feedback_text
        
        interview.save()
        
        # Update user analytics
        update_user_analytics(interview.user)
        
        return JsonResponse({
            'success': True,
            'interview_id': interview.id,
            'score': score,
            'recommendation': interview.recommendation,
            'message': 'Interview completed successfully'
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error ending interview: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def add_proctoring_alert(request):
    """Add a proctoring alert (face detection, tab switch, etc.)"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        interview_id = data.get('interview_id')
        alert_type = data.get('alert_type')
        
        interview = Interview.objects.get(id=interview_id)
        
        alert = ProctoringAlert.objects.create(
            interview=interview,
            alert_type=alert_type,
            severity=data.get('severity', 'medium'),
            message=data.get('message', ''),
            confidence_score=float(data.get('confidence_score', 0.5)),
            metadata=data.get('metadata', {})
        )
        
        # Increment violations count
        interview.violations_count += 1
        interview.save()
        
        return JsonResponse({
            'success': True,
            'alert_id': alert.id,
            'message': 'Proctoring alert recorded'
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error adding proctoring alert: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_past_interviews(request):
    """
    Get list of all completed interviews for a user
    For now, gets username from query parameter or request body
    GET /api/interview/past/?username=<username>
    POST /api/interview/past/ with JSON body {"username": "<username>"}
    """
    try:
        # Get username from query params or request body
        if request.method == 'GET':
            username = request.GET.get('username')
        else:
            data = json.loads(request.body)
            username = data.get('username')
        
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        
        user = User.objects.get(username=username)
        
        # Get all completed interviews for this user
        completed_interviews = Interview.objects.filter(
            user=user,
            completed_at__isnull=False
        ).order_by('-completed_at')
        
        interview_list = []
        for interview in completed_interviews:
            # Count answered questions
            questions = InterviewQuestion.objects.filter(interview=interview)
            total_questions = questions.count()
            answered = questions.filter(answer_text__isnull=False, answer_text__gt='').count()
            
            interview_data = {
                'id': interview.id,
                'interview_type': interview.interview_type,
                'difficulty': interview.difficulty,
                'job_role': interview.job_role,
                'domain': interview.domain or 'General',
                'score': interview.score or 0,
                'recommendation': interview.recommendation or 'Not Evaluated',
                'completion_rate': round((answered / max(total_questions, 1)) * 100) if total_questions > 0 else 0,
                'time_taken': interview.time_taken_seconds or 0,
                'duration_minutes': interview.duration_minutes or 0,
                'violations': interview.violations_count or 0,
                'total_questions': total_questions,
                'answered_questions': answered,
                'started_at': interview.started_at.isoformat() if interview.started_at else None,
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'mode': interview.mode,
            }
            interview_list.append(interview_data)
        
        return JsonResponse({
            'success': True,
            'interviews': interview_list,
            'total': len(interview_list)
        })
    
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        logger.error(f"Error fetching past interviews: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_past_interview_details(request, interview_id):
    """
    Get full details of a completed interview
    GET /api/interview/past/<interview_id>/?username=<username>
    """
    try:
        # Get username from query params for verification
        username = request.GET.get('username')
        
        if username:
            # Verify user ownership
            user = User.objects.get(username=username)
            interview = Interview.objects.get(id=interview_id, user=user, completed_at__isnull=False)
        else:
            # If no username provided, get the interview anyway
            interview = Interview.objects.get(id=interview_id, completed_at__isnull=False)
        
        # Get all questions and answers
        questions_data = InterviewQuestion.objects.filter(interview=interview).order_by('question_number')
        
        questions_list = []
        for q in questions_data:
            question_detail = {
                'id': q.id,
                'question_number': q.question_number,
                'question_text': q.question_text,
                'question_type': q.question_type,
                'answer_text': q.answer_text or '',
                'code_solution': q.code_solution or '',
                'answer_score': q.answer_score or 0,
                'feedback': q.feedback or '',
                'time_spent': q.time_spent_seconds or 0,
                'asked_at': q.asked_at.isoformat() if q.asked_at else None,
                'answered_at': q.answered_at.isoformat() if q.answered_at else None,
            }
            questions_list.append(question_detail)
        
        # Build detailed response
        result = {
            'success': True,
            'interview': {
                'id': interview.id,
                'interview_type': interview.interview_type,
                'difficulty': interview.difficulty,
                'job_role': interview.job_role,
                'domain': interview.domain or 'General',
                'score': interview.score or 0,
                'recommendation': interview.recommendation or 'Not Evaluated',
                'feedback': interview.feedback or '',
                'strengths': interview.strengths or [],
                'weaknesses': interview.weaknesses or [],
                'violations': interview.violations_count or 0,
                'time_taken': interview.time_taken_seconds or 0,
                'started_at': interview.started_at.isoformat() if interview.started_at else None,
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'mode': interview.mode,
                'transcript': interview.transcript or [],
                'proctoring_alerts': interview.proctoring_alerts or [],
            },
            'questions': questions_list,
            'questions_count': len(questions_list),
            'answered_count': len([q for q in questions_list if q['answer_text'].strip()]),
        }
        
        return JsonResponse(result)
    
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found or not completed'}, status=404)
    except Exception as e:
        logger.error(f"Error fetching interview details: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def check_face_presence(request):
    """Check if face is present and detect anomalies"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        interview_id = data.get('interview_id')
        face_detected = data.get('face_detected', False)
        face_count = data.get('face_count', 0)
        confidence = float(data.get('confidence', 0))
        head_turn = data.get('head_turn', 'straight')  # straight, left, right, down, up
        
        interview = Interview.objects.get(id=interview_id)
        alerts = []
        
        # Check for no face detected
        if not face_detected:
            alert = ProctoringAlert.objects.create(
                interview=interview,
                alert_type='face_not_visible',
                severity='high',
                message='Face not detected in view',
                confidence_score=0.0,
                metadata={'face_detected': False, 'timestamp': str(timezone.now())}
            )
            alerts.append({
                'type': 'face_not_visible',
                'severity': 'high',
                'message': 'Face not detected in view. Please look at the camera.'
            })
            interview.violations_count += 1
        
        # Check for multiple faces
        elif face_count > 1:
            alert = ProctoringAlert.objects.create(
                interview=interview,
                alert_type='multiple_faces',
                severity='high',
                message=f'{face_count} faces detected',
                confidence_score=confidence,
                metadata={'face_count': face_count, 'timestamp': str(timezone.now())}
            )
            alerts.append({
                'type': 'multiple_faces',
                'severity': 'high',
                'message': f'Multiple people detected. Only one person should be present.'
            })
            interview.violations_count += 1
        
        # Check for significant head turn
        if head_turn in ['left', 'right'] and confidence > 0.6:
            alert = ProctoringAlert.objects.create(
                interview=interview,
                alert_type='looking_away',
                severity='medium',
                message=f'Face turned {head_turn}',
                confidence_score=confidence,
                metadata={'direction': head_turn, 'timestamp': str(timezone.now())}
            )
            alerts.append({
                'type': 'looking_away',
                'severity': 'medium',
                'message': 'Please look at the camera and focus on the interview.'
            })
            interview.violations_count += 1
        
        interview.save()
        
        return JsonResponse({
            'success': True,
            'interview_id': interview_id,
            'alerts': alerts,
            'violations_count': interview.violations_count
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error checking face presence: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_interview_details(request, interview_id):
    """Get interview details"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        interview = Interview.objects.prefetch_related(
            'questions', 'alerts', 'system_checks'
        ).get(id=interview_id)
        
        questions_data = [
            {
                'id': q.id,
                'number': q.question_number,
                'text': q.question_text,
                'type': q.question_type,
                'answer': q.answer_text,
                'code': q.code_solution,
                'time_spent': q.time_spent_seconds,
                'score': q.answer_score,
                'feedback': q.feedback
            }
            for q in interview.questions.all()
        ]
        
        alerts_data = [
            {
                'id': a.id,
                'type': a.alert_type,
                'severity': a.severity,
                'message': a.message,
                'timestamp': a.timestamp.isoformat(),
                'confidence': a.confidence_score
            }
            for a in interview.alerts.all()
        ]
        
        return JsonResponse({
            'success': True,
            'interview': {
                'id': interview.id,
                'type': interview.interview_type,
                'difficulty': interview.difficulty,
                'mode': interview.mode,
                'job_role': interview.job_role,
                'duration': interview.duration_minutes,
                'score': interview.score,
                'recommendation': interview.recommendation,
                'feedback': interview.feedback,
                'started_at': interview.started_at.isoformat(),
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'time_taken': interview.time_taken_seconds,
                'violations': interview.violations_count,
                'questions': questions_data,
                'alerts': alerts_data
            }
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting interview details: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_user_interview_history(request, username):
    """Get interview history for a user"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        user = User.objects.get(username=username)
        interviews = Interview.objects.filter(user=user).order_by('-started_at')
        
        interviews_data = [
            {
                'id': i.id,
                'type': i.interview_type,
                'difficulty': i.difficulty,
                'score': i.score,
                'recommendation': i.recommendation,
                'started_at': i.started_at.isoformat(),
                'completed_at': i.completed_at.isoformat() if i.completed_at else None,
                'duration': i.duration_minutes,
                'mode': i.mode
            }
            for i in interviews
        ]
        
        return JsonResponse({
            'success': True,
            'username': username,
            'total_interviews': interviews.count(),
            'interviews': interviews_data
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting interview history: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


# Helper Functions

def get_client_ip(request):
    """Get client IP address from request"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def evaluate_answer_quality(answer_text, question_type='text'):
    """
    Evaluate the quality of an answer based on length, keywords, and structure
    Returns a score from 0-100
    """
    if not answer_text or not answer_text.strip():
        return 0  # No answer = 0 score
    
    answer_text = answer_text.strip()
    words = answer_text.split()
    word_count = len(words)
    
    # Initialize base score
    base_score = 30
    
    # Bonus for answer length (5+ words = good start)
    if word_count >= 5:
        base_score += 10
    if word_count >= 15:
        base_score += 10
    if word_count >= 30:
        base_score += 10
    if word_count >= 50:
        base_score += 10
    
    # Bonus for structure and depth indicators
    structure_keywords = ['because', 'example', 'first', 'then', 'finally', 'therefore', 
                         'however', 'important', 'approach', 'solution', 'method',
                         'algorithm', 'process', 'implementation', 'design', 'architecture']
    
    keyword_matches = sum(1 for keyword in structure_keywords if keyword.lower() in answer_text.lower())
    base_score += min(keyword_matches * 3, 20)  # Max 20 points for keywords
    
    # Bonus for technical terms (if coding/technical question)
    if question_type == 'coding':
        technical_terms = ['function', 'variable', 'loop', 'condition', 'array', 'object',
                          'class', 'method', 'parameter', 'return', 'time', 'space', 'complexity']
        tech_matches = sum(1 for term in technical_terms if term.lower() in answer_text.lower())
        base_score += min(tech_matches * 2, 15)
    
    # Cap at 100
    return min(base_score, 100)


def calculate_interview_score(interview):
    """Calculate interview score based on actual answer evaluation"""
    try:
        questions = interview.questions.all()
        
        if not questions.exists():
            return 50  # Default score if no questions
        
        # Evaluate each answer and calculate average
        total_score = 0
        evaluated_count = 0
        
        for question in questions:
            # Determine question type
            question_type = getattr(question, 'question_type', 'text')
            answer_text = question.answer_text or ""
            code_solution = getattr(question, 'code_solution', '') or ""
            
            # Evaluate written answer
            answer_score = evaluate_answer_quality(answer_text, question_type)
            
            # Bonus for code solutions (in coding questions)
            if question_type == 'coding' and code_solution.strip():
                code_score = evaluate_answer_quality(code_solution, 'coding')
                answer_score = (answer_score + code_score) / 2
            
            total_score += answer_score
            evaluated_count += 1
        
        # Calculate average score
        average_score = total_score / evaluated_count if evaluated_count > 0 else 50
        
        # Adjust for violations (5 points per violation)
        violation_penalty = getattr(interview, 'violations_count', 0) * 5
        
        # Apply penalties based on critical violations
        critical_violations = getattr(interview, 'critical_violations', 0) if hasattr(interview, 'critical_violations') else 0
        critical_penalty = critical_violations * 10
        
        # Calculate final score
        final_score = max(0, average_score - violation_penalty - critical_penalty)
        
        return round(final_score, 2)
    except Exception as e:
        logger.error(f"Error calculating interview score: {str(e)}")
        return 50  # Return default score on error


def get_recommendation(score):
    """Get recommendation based on score"""
    if score >= 80:
        return 'strong_hire'
    elif score >= 65:
        return 'hire'
    elif score >= 50:
        return 'lean_hire'
    else:
        return 'no_hire'


def analyze_answer_insights(questions):
    """Analyze answers to generate strengths and weaknesses"""
    strengths = []
    weaknesses = []
    
    total_length = 0
    answer_count = 0
    code_count = 0
    
    for question in questions:
        answer_text = question.answer_text or ""
        code_text = getattr(question, 'code_solution', '') or ""
        
        if answer_text.strip():
            answer_count += 1
            total_length += len(answer_text.split())
            
            # Check for depth in answer
            if len(answer_text.split()) > 30:
                strengths.append("Provided detailed explanations for concepts")
            elif len(answer_text.split()) < 10:
                weaknesses.append("Some answers were too brief and lacked detail")
        
        # Check for coding skills
        if question.question_type == 'coding' and code_text.strip():
            code_count += 1
            # Check for common good practices
            if any(keyword in code_text.lower() for keyword in ['def ', 'function ', 'class ', 'return']):
                strengths.append("Demonstrated ability to write functional code")
            if any(keyword in code_text.lower() for keyword in ['comment', '#', '/*', '*/']):
                strengths.append("Code includes helpful comments")
        elif question.question_type == 'coding' and not code_text.strip():
            weaknesses.append("Coding questions need working code solutions, not just explanations")
    
    # Calculate average answer length
    avg_length = total_length / answer_count if answer_count > 0 else 0
    
    # Generate generic insights if no specific ones
    if not strengths:
        if avg_length > 20:
            strengths.append("Clear and comprehensive thought process")
        else:
            strengths.append("Quick response to questions")
    
    if not weaknesses:
        if answer_count < len(questions):
            weaknesses.append("Some questions were skipped - try to answer all questions")
        else:
            weaknesses.append("Review answers to ensure technical accuracy")
    
    # Add code-specific feedback
    if code_count == 0 and questions.filter(question_type='coding').exists():
        weaksame = "No functional code solutions provided for coding questions"
        if weaksame not in weaknesses:
            weaknesses.append(weaksame)
    
    return strengths[:3], weaknesses[:3]


def generate_personalized_suggestions(interview, score, strengths, weaknesses):
    """Generate personalized suggestions based on performance"""
    suggestions = []
    
    # Base suggestions on score
    if score < 50:
        suggestions.append("Focus on understanding core concepts before the interview")
        suggestions.append("Practice similar interview questions in advance")
        suggestions.append("Take time to structure your answer before speaking")
    elif score < 65:
        suggestions.append("Spend more time on problem-solving techniques")
        suggestions.append("Practice explaining your solutions clearly")
        suggestions.append("Review commonly asked interview questions for your role")
    elif score < 80:
        suggestions.append("Work on handling edge cases in your solutions")
        suggestions.append("Practice optimizing your answers for time and space complexity")
        suggestions.append("Build more real-world projects to strengthen practical skills")
    else:
        suggestions.append("Great job! Continue practicing to maintain your skills")
        suggestions.append("Focus on very complex system design problems")
        suggestions.append("Help others and mentor to reinforce your learning")
    
    # Add type-specific suggestions
    if interview.interview_type == 'technical':
        suggestions.append("Practice coding problems on platforms like LeetCode or HackerRank")
    elif interview.interview_type == 'behavioral':
        suggestions.append("Use STAR method (Situation, Task, Action, Result) for behavioral answers")
    elif interview.interview_type == 'system_design':
        suggestions.append("Study system design patterns and trade-offs between different architectures")
    
    # Add violation feedback
    if getattr(interview, 'violations_count', 0) > 0:
        suggestions.append(f"Review proctoring rules - {interview.violations_count} violations detected")
    
    return suggestions[:4]  # Return top 4 suggestions


def generate_feedback(interview, score):
    """Generate comprehensive feedback based on interview performance"""
    try:
        questions = interview.questions.all()
        total_questions = questions.count()
        answered = questions.filter(answer_text__isnull=False).exclude(answer_text='').count()
        violations = getattr(interview, 'violations_count', 0)
        time_seconds = getattr(interview, 'time_taken_seconds', 0)
        time_minutes = time_seconds // 60 if time_seconds else 0
        
        # Analyze answers for insights
        strengths, weaknesses = analyze_answer_insights(questions)
        suggestions = generate_personalized_suggestions(interview, score, strengths, weaknesses)
        
        # Create detailed feedback
        feedback = f"Your performance was analyzed across multiple dimensions. "
        
        if score >= 80:
            feedback += f"Excellent work! You achieved a strong score of {score}%. "
        elif score >= 65:
            feedback += f"Good performance with a score of {score}%. "
        elif score >= 50:
            feedback += f"Average performance with a score of {score}%. "
        else:
            feedback += f"Fair performance with a score of {score}%. "
        
        feedback += f"You answered {answered} out of {total_questions} questions in {time_minutes} minutes. "
        
        if violations > 0:
            feedback += f"Note: {violations} proctoring violations were recorded. "
        
        feedback += "Review the detailed feedback below to improve your performance."
        
        return feedback.strip()
    except Exception as e:
        logger.error(f"Error generating feedback: {str(e)}")
        return f"Interview Score: {score}/100"


def update_user_analytics(user):
    """Update user interview analytics"""
    try:
        if not user:
            return
            
        interviews = user.interviews.filter(completed_at__isnull=False)
        
        if not interviews.exists():
            return
        
        analytics, created = InterviewAnalytics.objects.get_or_create(user=user)
        
        scores = [i.score for i in interviews if i.score is not None]
        
        if scores:
            analytics.total_interviews = interviews.count()
            analytics.average_score = round(sum(scores) / len(scores), 2)
            analytics.best_score = max(scores)
            analytics.worst_score = min(scores)
            
            # Calculate improvement trend
            if len(scores) >= 2:
                recent = scores[-5:] if len(scores) >= 5 else scores
                older = scores[:5]
                recent_avg = sum(recent) / len(recent)
                older_avg = sum(older) / len(older)
                
                if older_avg > 0:
                    analytics.improvement_trend = round(((recent_avg - older_avg) / older_avg) * 100, 2)
            
            # Count by type
            analytics.technical_interviews = interviews.filter(interview_type='technical').count()
            analytics.behavioral_interviews = interviews.filter(interview_type='behavioral').count()
            
            # Count by difficulty
            for difficulty in ['beginner', 'intermediate', 'hard', 'expert']:
                diff_scores = [s for i, s in zip(interviews, scores) if i.difficulty == difficulty]
                if diff_scores:
                    field_name = f'{difficulty}_avg_score'
                    if hasattr(analytics, field_name):
                        setattr(analytics, field_name, round(sum(diff_scores) / len(diff_scores), 2))
            
            # Violations stats
            analytics.total_violations = sum(i.violations_count for i in interviews if i.violations_count)
            
            analytics.save()
    except Exception as e:
        logger.error(f"Error updating user analytics: {str(e)}")
        raise  # Re-raise so the caller can catch it


@csrf_exempt
def get_questions(request, interview_id):
    """Get questions for an interview session"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        interview = Interview.objects.get(id=interview_id)
        
        # Generate questions based on interview type and difficulty
        question_bank = {
            'technical': {
                'beginner': [
                    {'id': 1, 'text': 'What is the difference between var, let, and const in JavaScript?', 'kind': 'text'},
                    {'id': 2, 'text': 'Explain what a REST API is and its main principles.', 'kind': 'text'},
                    {'id': 3, 'text': 'Write a function to reverse a string.', 'kind': 'coding', 'starterCode': 'function reverseString(str) {\n  // Your code here\n}'},
                    {'id': 4, 'text': 'What is the purpose of Git version control?', 'kind': 'text'},
                    {'id': 5, 'text': 'Explain the difference between SQL and NoSQL databases.', 'kind': 'text'},
                    {'id': 6, 'text': 'Write a function to check if a number is prime.', 'kind': 'coding', 'starterCode': 'function isPrime(n) {\n  // Your code here\n}'}
                ],
                'intermediate': [
                    {'id': 1, 'text': 'Explain closures in JavaScript with an example.', 'kind': 'text'},
                    {'id': 2, 'text': 'What is the difference between authentication and authorization?', 'kind': 'text'},
                    {'id': 3, 'text': 'Implement a function to find the longest substring without repeating characters.', 'kind': 'coding', 'starterCode': 'function lengthOfLongestSubstring(s) {\n  // Your code here\n}'},
                    {'id': 4, 'text': 'How would you optimize a slow database query?', 'kind': 'text'},
                    {'id': 5, 'text': 'Explain microservices architecture and its benefits.', 'kind': 'text'},
                    {'id': 6, 'text': 'Write a function to implement binary search.', 'kind': 'coding', 'starterCode': 'function binarySearch(arr, target) {\n  // Your code here\n}'}
                ],
                'hard': [
                    {'id': 1, 'text': 'Design a scalable URL shortening service like bit.ly.', 'kind': 'text'},
                    {'id': 2, 'text': 'Explain how React virtual DOM works and its benefits.', 'kind': 'text'},
                    {'id': 3, 'text': 'Implement an LRU cache with O(1) operations.', 'kind': 'coding', 'starterCode': 'class LRUCache {\n  constructor(capacity) {\n    // Your code here\n  }\n}'},
                    {'id': 4, 'text': 'How would you design a distributed lock system?', 'kind': 'text'},
                    {'id': 5, 'text': 'Explain event loop in Node.js and async programming.', 'kind': 'text'},
                    {'id': 6, 'text': 'Solve the N-Queens problem.', 'kind': 'coding', 'starterCode': 'function solveNQueens(n) {\n  // Your code here\n}'}
                ]
            },
            'behavioral': {
                'beginner': [
                    {'id': 1, 'text': 'Tell me about yourself and your background.', 'kind': 'text'},
                    {'id': 2, 'text': 'Why are you interested in this position?', 'kind': 'text'},
                    {'id': 3, 'text': 'What are your strengths and weaknesses?', 'kind': 'text'},
                    {'id': 4, 'text': 'Describe a challenging project you worked on.', 'kind': 'text'},
                    {'id': 5, 'text': 'How do you handle tight deadlines?', 'kind': 'text'},
                    {'id': 6, 'text': 'Where do you see yourself in 5 years?', 'kind': 'text'}
                ],
                'intermediate': [
                    {'id': 1, 'text': 'Describe a time when you had a conflict with a team member.', 'kind': 'text'},
                    {'id': 2, 'text': 'Tell me about a time you failed and what you learned.', 'kind': 'text'},
                    {'id': 3, 'text': 'How do you prioritize tasks when everything is urgent?', 'kind': 'text'},
                    {'id': 4, 'text': 'Describe a time you had to learn something completely new.', 'kind': 'text'},
                    {'id': 5, 'text': 'How do you handle feedback and criticism?', 'kind': 'text'},
                    {'id': 6, 'text': 'Tell me about a time you showed leadership.', 'kind': 'text'}
                ]
            },
            'system_design': {
                'intermediate': [
                    {'id': 1, 'text': 'Design a notification system for a social media platform.', 'kind': 'text'},
                    {'id': 2, 'text': 'How would you design a chat application like WhatsApp?', 'kind': 'text'},
                    {'id': 3, 'text': 'Design a rate limiter for an API.', 'kind': 'text'},
                    {'id': 4, 'text': 'How would you design a file storage system like Dropbox?', 'kind': 'text'},
                    {'id': 5, 'text': 'Design a recommendation system for e-commerce.', 'kind': 'text'},
                    {'id': 6, 'text': 'How would you design a ride-sharing service like Uber?', 'kind': 'text'}
                ],
                'hard': [
                    {'id': 1, 'text': 'Design YouTube or Netflix video streaming platform.', 'kind': 'text'},
                    {'id': 2, 'text': 'Design a distributed message queue system.', 'kind': 'text'},
                    {'id': 3, 'text': 'How would you design Twitter/X with billions of users?', 'kind': 'text'},
                    {'id': 4, 'text': 'Design a global CDN network.', 'kind': 'text'},
                    {'id': 5, 'text': 'Design a real-time collaborative editing system like Google Docs.', 'kind': 'text'},
                    {'id': 6, 'text': 'How would you design a search engine like Google?', 'kind': 'text'}
                ]
            }
        }
        
        # Get appropriate questions based on interview type and difficulty
        interview_type = interview.interview_type
        difficulty = interview.difficulty
        
        questions = question_bank.get(interview_type, {}).get(difficulty, [])
        if not questions:
            questions = question_bank.get('technical', {}).get('beginner', [])

        role_context = (interview.job_role or '').strip()
        domain_context = (interview.domain or '').strip()

        personalized_questions = []
        for question in questions:
            cloned = dict(question)
            base_text = cloned.get('text', '').strip()
            if role_context and domain_context:
                cloned['text'] = f"{base_text} (Context: {role_context} role in {domain_context} domain.)"
            elif role_context:
                cloned['text'] = f"{base_text} (Context: {role_context} role.)"
            elif domain_context:
                cloned['text'] = f"{base_text} (Context: {domain_context} domain.)"
            personalized_questions.append(cloned)
        
        return JsonResponse({
            'success': True,
            'questions': personalized_questions,
            'language': 'english',
            'interview_id': interview_id
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error getting questions: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def submit_interview(request, interview_id):
    """Submit interview with all answers and calculate results - can be called anytime"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        
        try:
            interview = Interview.objects.get(id=interview_id)
        except Interview.DoesNotExist:
            logger.error(f"Interview not found: {interview_id}")
            return JsonResponse({
                'error': 'Interview not found',
                'success': False,
                'message': 'The interview session was not found. Please start a new interview.'
            }, status=404)
        
        # Set completed timestamp
        interview.completed_at = timezone.now()
        
        # Calculate time taken (handle case where started_at might not be set)
        if interview.started_at:
            time_diff = interview.completed_at - interview.started_at
            interview.time_taken_seconds = int(time_diff.total_seconds())
        else:
            # If started_at is not set, use provided time or default
            interview.time_taken_seconds = data.get('timeTaken', 0)
        
        # Save answers (handle empty/null cases)
        answers = data.get('answers', {}) or {}
        code_answers = data.get('codeAnswers', {}) or {}
        
        for question_num, answer_text in answers.items():
            code = code_answers.get(question_num, '')
            question, created = InterviewQuestion.objects.get_or_create(
                interview=interview,
                question_number=int(question_num),
                defaults={'question_text': f'Question {question_num}'}
            )
            question.answer_text = answer_text
            question.code_solution = code
            question.answered_at = timezone.now()
            question.save()
        
        # Update violations count (handle both regular and critical violations)
        violations_count = data.get('violationsCount', 0) or 0
        critical_violations = data.get('criticalViolations', 0) or 0
        auto_submitted = data.get('autoSubmitted', False) or False
        
        interview.violations_count = violations_count
        
        # Add note if auto-submitted due to critical violations
        if auto_submitted:
            note = f"Interview auto-submitted due to {critical_violations} critical violations"
            if hasattr(interview, 'notes'):
                interview.notes = note
        
        # Calculate score (apply extra penalty for critical violations)
        score = calculate_interview_score(interview)
        
        # Apply additional penalty for critical violations
        if critical_violations > 0:
            critical_penalty = critical_violations * 10  # 10 points per critical violation
            score = max(0, score - critical_penalty)
        
        interview.score = score
        
        # Generate recommendation and feedback
        interview.recommendation = get_recommendation(score)
        interview.feedback = generate_feedback(interview, score)
        
        interview.save()
        
        # Update user analytics (non-blocking - don't fail if this errors)
        try:
            if interview.user:
                update_user_analytics(interview.user)
        except Exception as analytics_error:
            logger.warning(f"Failed to update user analytics: {str(analytics_error)}")
        
        # Get all questions for analysis
        questions = interview.questions.all()
        
        # Build results
        answered_questions = questions.filter(answer_text__isnull=False).exclude(answer_text='').count()
        total_questions = max(questions.count(), 6)
        completion_rate = round((answered_questions / total_questions) * 100)
        
        # Generate personalized insights based on answers
        strengths, weaknesses = analyze_answer_insights(questions)
        suggestions = generate_personalized_suggestions(interview, score, strengths, weaknesses)
        
        # Build comprehensive results
        results = {
            'score': score,
            'completionRate': completion_rate,
            'answeredQuestions': answered_questions,
            'totalQuestions': total_questions,
            'timeTaken': interview.time_taken_seconds,
            'feedback': interview.feedback,
            'interviewType': interview.interview_type,
            'difficulty': interview.difficulty,
            'domain': interview.domain or 'General',
            'strengths': strengths if strengths else [
                'Demonstrated effort in answering questions',
                'Completed the interview within the time limit',
                'Responded to interview challenges'
            ],
            'weaknesses': weaknesses if weaknesses else [
                'Review answers for technical accuracy',
                'Practice more similar interview questions',
                'Work on explaining answers more clearly'
            ],
            'recommendation': interview.recommendation,
            'violations': violations_count,
            'criticalViolations': critical_violations,
            'autoSubmitted': auto_submitted,
            'proctoringAlerts': list(ProctoringAlert.objects.filter(interview=interview).values('alert_type', 'severity', 'message')),
            'subscriptionMode': interview.mode,
            'scoreBreakdown': {
                'completionScore': completion_rate,
                'depthScore': min(round(score * 1.1), 100),
                'codingScore': min(round(score * 0.95), 100) if interview.interview_type == 'technical' else 0,
                'violationPenalty': min(violations_count * 5, 100),
                'criticalPenalty': min(critical_violations * 10, 100)
            },
            'detailedFeedback': {
                'communicationQuality': 'Excellent' if score > 85 else ('Good' if score > 70 else ('Fair' if score > 50 else 'Needs Improvement')),
                'technicalDepth': 'Expert' if score > 85 else ('Strong' if score > 75 else ('Moderate' if score > 50 else 'Beginner')),
                'paceAndTiming': 'Excellent' if interview.time_taken_seconds < 1200 else ('Good' if interview.time_taken_seconds < 1800 else ('Average' if interview.time_taken_seconds < 2400 else 'Slow')),
                'proctoringSummary': f'No violations' if violations_count == 0 else f'{violations_count} violation{"s" if violations_count > 1 else ""} detected',
                'nextSteps': suggestions
            }
        }
        
        return JsonResponse({
            'success': True,
            'interview_id': interview.id,
            'results': results,
            'message': 'Interview submitted successfully'
        })
    except Interview.DoesNotExist:
        logger.error(f"Interview not found: {interview_id}")
        return JsonResponse({'error': 'Interview not found', 'success': False}, status=404)
    except json.JSONDecodeError as e:
        logger.error(f"Invalid JSON in request: {str(e)}")
        return JsonResponse({'error': 'Invalid JSON format', 'success': False}, status=400)
    except Exception as e:
        logger.error(f"Error submitting interview {interview_id}: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        return JsonResponse({
            'error': f'Server error: {str(e)}',
            'success': False,
            'details': 'Please check server logs for more information'
        }, status=500)


@csrf_exempt
def upload_media(request, interview_id):
    """Upload interview media (audio/video recordings)"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        interview = Interview.objects.get(id=interview_id)
        
        media_file = request.FILES.get('media')
        media_type = request.POST.get('type', 'unknown')
        
        if not media_file:
            return JsonResponse({'error': 'No media file provided'}, status=400)
        
        # Save media file (in production, upload to S3 or similar)
        # For now, just acknowledge receipt
        
        return JsonResponse({
            'success': True,
            'message': f'{media_type} media uploaded successfully',
            'interview_id': interview_id
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error uploading media: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def add_proctoring_alert_by_id(request, interview_id):
    """Add a proctoring alert for a specific interview"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        data = json.loads(request.body)
        interview = Interview.objects.get(id=interview_id)
        
        alert_type = data.get('type')
        
        alert = ProctoringAlert.objects.create(
            interview=interview,
            alert_type=alert_type,
            severity=data.get('severity', 'medium'),
            message=data.get('description', ''),
            confidence_score=float(data.get('confidence_score', 0.8)),
            metadata=data.get('metadata', {})
        )
        
        # Increment violations count
        interview.violations_count += 1
        interview.save()
        
        return JsonResponse({
            'success': True,
            'alert_id': alert.id,
            'message': 'Proctoring alert recorded'
        })
    except Interview.DoesNotExist:
        return JsonResponse({'error': 'Interview not found'}, status=404)
    except Exception as e:
        logger.error(f"Error adding proctoring alert: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
