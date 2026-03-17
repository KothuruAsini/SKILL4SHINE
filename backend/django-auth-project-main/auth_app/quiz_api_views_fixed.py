from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from datetime import datetime
import random
from .models import Course, Quiz, Question, Option

# Quiz API Views
# In-memory storage for quiz history (use database in production)

quiz_history_store = []
QUIZ_QUESTION_LIMIT = 20


def _seed_basic_questions(quiz):
    """Create a minimal question set when a quiz has no questions."""
    base_questions = [
        {
            'question': 'What is a variable in programming?',
            'options': ['A container for data', 'A CSS selector', 'A server process', 'A database table'],
            'correct': 0,
        },
        {
            'question': 'Which HTTP method is commonly used to create data?',
            'options': ['GET', 'POST', 'DELETE', 'HEAD'],
            'correct': 1,
        },
        {
            'question': 'What does API stand for?',
            'options': ['Application Programming Interface', 'Advanced Program Integration', 'Applied Protocol Interface', 'Automated Program Input'],
            'correct': 0,
        },
    ]

    for idx in range(QUIZ_QUESTION_LIMIT):
        template = base_questions[idx % len(base_questions)]
        question = Question.objects.create(
            quiz=quiz,
            question_text=f"Q{idx + 1}. {template['question']}",
            difficulty='medium',
            order=idx,
        )
        for opt_idx, opt_text in enumerate(template['options']):
            Option.objects.create(
                question=question,
                option_text=opt_text,
                is_correct=(opt_idx == template['correct']),
                order=opt_idx,
            )

@csrf_exempt
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def quiz_by_course(request, course_id):
    """
    Get quiz for a course - returns random 20 questions
    """
    try:
        course = Course.objects.filter(id=course_id).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

        # Get or create quiz for this course
        quiz = Quiz.objects.filter(course_id=course_id, is_active=True).first()
        if not quiz:
            quiz = Quiz.objects.create(
                course=course,
                title=f"{course.title} - Quiz",
                description=f"Quiz for {course.title}",
                duration_minutes=15,
                total_questions=0,
                passing_score=50,
                is_active=True,
            )
        
        # Get all questions for this quiz
        questions = Question.objects.filter(quiz=quiz).select_related('quiz').prefetch_related('options')

        if questions.count() < QUIZ_QUESTION_LIMIT:
            Question.objects.filter(quiz=quiz).delete()
            _seed_basic_questions(quiz)
            questions = Question.objects.filter(quiz=quiz).select_related('quiz').prefetch_related('options')
        
        # Get all questions as list
        questions_list = list(questions)
        
        # Shuffle and get 15 random questions
        random.shuffle(questions_list)
        selected_questions = questions_list[:QUIZ_QUESTION_LIMIT]
        
        # Serialize questions
        questions_data = []
        for q in selected_questions:
            options = q.options.all()
            options_data = [
                {
                    'id': opt.id,
                    'text': opt.option_text,
                    'is_correct': opt.is_correct
                }
                for opt in options
            ]
            
            questions_data.append({
                'id': q.id,
                'text': q.question_text,
                'options': options_data
            })
        
        return Response({
            'id': quiz.id,
            'title': quiz.title,
            'course_id': course_id,
            'questions': questions_data,
            'total_available': questions.count()
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@csrf_exempt
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def quiz_history(request):
    """
    Get quiz history for the current user
    """
    global quiz_history_store
    
    user_id = request.user.id
    user_history = [h for h in quiz_history_store if h.get('user_id') == user_id]
    
    return Response(user_history)


@csrf_exempt
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_quiz_history(request):
    """
    Save quiz result to history
    """
    global quiz_history_store
    
    try:
        data = request.data
        
        history_entry = {
            'id': len(quiz_history_store) + 1,
            'user_id': request.user.id,
            'course_id': data.get('course_id'),
            'quiz_id': data.get('quiz_id'),
            'score': data.get('score'),
            'total_questions': data.get('total_questions'),
            'percentage': round((data.get('score', 0) / data.get('total_questions', 1)) * 100, 2),
            'answers': data.get('answers', {}),
            'created_at': datetime.now().isoformat()
        }
        
        quiz_history_store.append(history_entry)
        
        return Response({
            'success': True,
            'history_id': history_entry['id']
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@csrf_exempt
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def quiz_history_detail(request, history_id):
    """
    Get detailed quiz history entry
    """
    global quiz_history_store
    
    user_id = request.user.id
    entry = next((h for h in quiz_history_store if h.get('id') == history_id and h.get('user_id') == user_id), None)
    
    if not entry:
        return Response(
            {'error': 'History entry not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    return Response(entry)
