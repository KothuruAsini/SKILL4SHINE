"""
Simple Quiz API - No authentication required
"""

import random
from datetime import datetime

from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse

from .models import Course, Option, Question, Quiz, QuizResult, User


# Fallback quiz questions
FALLBACK_QUESTIONS = [
    {
        "question": "What is the correct way to declare a variable in JavaScript?",
        "difficulty": "easy",
        "options": [
            {"text": "var x = 5", "is_correct": True},
            {"text": "variable x = 5", "is_correct": False},
            {"text": "v x = 5", "is_correct": False},
            {"text": "int x = 5", "is_correct": False}
        ],
    },
    {
        "question": "What does HTML stand for?",
        "difficulty": "easy",
        "options": [
            {"text": "Hyper Text Markup Language", "is_correct": True},
            {"text": "High Tech Modern Language", "is_correct": False},
            {"text": "Hyper Transfer Markup Language", "is_correct": False},
            {"text": "Home Tool Markup Language", "is_correct": False}
        ],
    },
    {
        "question": "What is the time complexity of accessing an array element?",
        "difficulty": "easy",
        "options": [
            {"text": "O(1)", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ],
    },
    {
        "question": "Which data structure follows LIFO?",
        "difficulty": "easy",
        "options": [
            {"text": "Queue", "is_correct": False},
            {"text": "Stack", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Linked List", "is_correct": False}
        ],
    },
    {
        "question": "What does CSS stand for?",
        "difficulty": "easy",
        "options": [
            {"text": "Cascading Style Sheets", "is_correct": True},
            {"text": "Creative Style Sheets", "is_correct": False},
            {"text": "Computer Style Sheets", "is_correct": False},
            {"text": "Colorful Style Sheets", "is_correct": False}
        ],
    },
    {
        "question": "What is a function in Python?",
        "difficulty": "easy",
        "options": [
            {"text": "A reusable block of code", "is_correct": True},
            {"text": "A type of variable", "is_correct": False},
            {"text": "A loop structure", "is_correct": False},
            {"text": "An if statement", "is_correct": False}
        ],
    },
    {
        "question": "What is REST API?",
        "difficulty": "medium",
        "options": [
            {"text": "Representational State Transfer API", "is_correct": True},
            {"text": "Request Error Service Transfer", "is_correct": False},
            {"text": "Resource End State Transfer", "is_correct": False},
            {"text": "Rapid Environment Setup Tool", "is_correct": False}
        ],
    },
    {
        "question": "What is the purpose of a database?",
        "difficulty": "easy",
        "options": [
            {"text": "Store and organize data", "is_correct": True},
            {"text": "Display websites", "is_correct": False},
            {"text": "Create user interfaces", "is_correct": False},
            {"text": "Design graphics", "is_correct": False}
        ],
    },
]


def _get_or_create_course_quiz(course_id):
    """Get or create quiz for a course"""
    course = Course.objects.filter(id=course_id).first()
    
    if not course:
        # Try to get admin user
        admin_user = User.objects.filter(username='admin').first()
        if not admin_user:
            admin_user = User.objects.filter(is_staff=True).first()
        if not admin_user:
            admin_user = User.objects.first()
        
        if not admin_user:
            # Create a simple placeholder course
            course = Course.objects.create(
                id=course_id,
                title=f"Course {course_id}",
                description=f"Quiz for Course {course_id}",
                topic="General",
            )
        else:
            course = Course.objects.create(
                id=course_id,
                title=f"Course {course_id}",
                description=f"Quiz for Course {course_id}",
                topic="General",
                instructor=admin_user,
            )

    quiz = Quiz.objects.filter(course_id=course_id, is_active=True).first()
    if quiz:
        if not Question.objects.filter(quiz=quiz).exists():
            _populate_quiz_questions(quiz, course)
        return quiz

    quiz = Quiz.objects.create(
        course=course,
        title=f'{course.title} - Quiz',
        description=f'Test your knowledge of {course.title}',
        duration_minutes=15,
        total_questions=0,
        passing_score=50,
        is_active=True,
    )
    _populate_quiz_questions(quiz, course)
    return quiz


def _populate_quiz_questions(quiz, course):
    """Populate quiz with fallback questions"""
    for question_index, question_data in enumerate(FALLBACK_QUESTIONS):
        question = Question.objects.create(
            quiz=quiz,
            question_text=question_data.get('question', ''),
            difficulty=question_data.get('difficulty', 'medium'),
            order=question_index,
            explanation=question_data.get('explanation', ''),
        )

        options = question_data.get('options', [])
        if options and not any(option.get('is_correct') for option in options):
            options[0]['is_correct'] = True

        for option_index, option_data in enumerate(options[:4]):
            Option.objects.create(
                question=question,
                option_text=option_data.get('text', ''),
                is_correct=bool(option_data.get('is_correct', False)),
                order=option_index,
            )

    quiz.total_questions = len(FALLBACK_QUESTIONS)
    quiz.save(update_fields=['total_questions'])


@csrf_exempt
def quiz_by_course_simple(request, course_id=None):
    """Get quiz for a course - no authentication required"""
    try:
        if course_id is None:
            course_id = request.GET.get('course_id')
        
        if not course_id:
            return JsonResponse({'error': 'course_id is required'}, status=400)
        
        try:
            course_id = int(course_id)
        except (ValueError, TypeError):
            return JsonResponse({'error': 'course_id must be an integer'}, status=400)
        
        quiz = _get_or_create_course_quiz(course_id)

        if not quiz:
            return JsonResponse({'error': 'Course not found'}, status=404)

        questions = Question.objects.filter(quiz=quiz).prefetch_related('options')

        if not questions.exists():
            return JsonResponse({
                'error': 'No quiz questions available',
                'id': quiz.id,
                'title': quiz.title,
                'course_id': course_id,
                'duration_minutes': quiz.duration_minutes,
                'questions': [],
            }, status=200)

        questions_list = list(questions)
        random.shuffle(questions_list)
        selected_questions = questions_list[:20]

        questions_data = []
        for question in selected_questions:
            options_data = [
                {
                    'id': option.id,
                    'text': option.option_text,
                    'is_correct': option.is_correct,
                }
                for option in question.options.all()
            ]

            questions_data.append(
                {
                    'id': question.id,
                    'text': question.question_text,
                    'options': options_data,
                    'difficulty': question.difficulty,
                    'explanation': question.explanation,
                }
            )

        return JsonResponse(
            {
                'id': quiz.id,
                'title': quiz.title,
                'description': quiz.description,
                'course_id': course_id,
                'duration_minutes': quiz.duration_minutes,
                'questions': questions_data,
                'total_available': questions.count(),
            }
        )

    except Exception as exc:
        return JsonResponse({'error': str(exc)}, status=500)


@csrf_exempt
def quiz_history_simple(request):
    """Get quiz history - no authentication required"""
    # For now, return empty history
    return JsonResponse([])


@csrf_exempt
def submit_quiz_simple(request):
    """Submit quiz - no authentication required"""
    try:
        import json
        data = json.loads(request.body) if request.body else {}
        quiz_id = data.get('quiz_id')
        answers = data.get('answers', {})
        
        if not quiz_id:
            return JsonResponse({'error': 'quiz_id is required'}, status=400)
        
        quiz = Quiz.objects.filter(id=quiz_id).first()
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        
        questions = Question.objects.filter(quiz=quiz).prefetch_related('options')
        total_questions = len(questions)
        correct_answers = 0
        wrong_answers = 0
        unanswered = 0
        
        for question in questions:
            selected_option_id = answers.get(str(question.id))
            if selected_option_id is None:
                unanswered += 1
                continue
            
            selected_option = question.options.filter(id=selected_option_id).first()
            if selected_option and selected_option.is_correct:
                correct_answers += 1
            else:
                wrong_answers += 1
        
        score_percentage = (correct_answers / total_questions * 100) if total_questions > 0 else 0
        passed = score_percentage >= quiz.passing_score
        
        # Get or create anonymous user for demo
        anonymous_user, _ = User.objects.get_or_create(
            username='demo_user',
            defaults={'email': 'demo@example.com'}
        )
        
        # Save result (optional - can be skipped for anonymous)
        # For demo purposes, we just return the score
        
        return JsonResponse({
            'success': True,
            'total_questions': total_questions,
            'correct_answers': correct_answers,
            'wrong_answers': wrong_answers,
            'unanswered': unanswered,
            'score_percentage': round(score_percentage, 2),
            'passed': passed,
        })
        
    except Exception as exc:
        return JsonResponse({'error': str(exc)}, status=500)


@csrf_exempt
def quiz_result_detail_simple(request, result_id):
    """Get quiz result detail - no authentication"""
    return JsonResponse({'error': 'Result not found'}, status=404)
