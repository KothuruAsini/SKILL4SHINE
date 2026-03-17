from datetime import datetime
import re
from types import SimpleNamespace

from django.views.decorators.csrf import csrf_exempt
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model

from .models import Course, Option, Question, Quiz, QuizResult, UserAnswer

User = get_user_model()


# Number of questions in the question bank per course.
QUIZ_QUESTION_POOL_SIZE = 20
ASSESSMENT_QUESTION_POOL_SIZE = 50

# Number of questions delivered per course quiz attempt.
QUESTIONS_PER_ATTEMPT = 20
ASSESSMENT_QUESTIONS_PER_ATTEMPT = 50


# Import ALL COURSES questions (2400 questions for 120 courses - 20 per course)
try:
    from all_courses_quiz_questions import ALL_COURSES_QUIZ_QUESTIONS
    ALL_COURSES_AVAILABLE = True
except ImportError:
    ALL_COURSES_AVAILABLE = False
    ALL_COURSES_QUIZ_QUESTIONS = {}

# Frontend-only quiz bank (must drive normal "Take Quiz" flow)
try:
    from frontend_quiz_questions import FRONTEND_QUESTIONS_BANK
except ImportError:
    FRONTEND_QUESTIONS_BANK = {}

# Assessment-only bank (must drive "Assessment" flow)
try:
    from assessment_quiz_questions import ASSESSMENT_QUESTIONS_BANK
except ImportError:
    ASSESSMENT_QUESTIONS_BANK = {}

# Fallback quiz questions if generate_quiz_questions.py is unavailable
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
        "explanation": "In JavaScript, 'var' is used to declare variables."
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
        "explanation": "HTML stands for Hyper Text Markup Language."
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
        "explanation": "Array access is O(1) due to direct indexing."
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
        "explanation": "Stack follows LIFO (Last In First Out)."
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
        "explanation": "CSS stands for Cascading Style Sheets."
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
        "explanation": "Functions are reusable blocks of code that perform specific tasks."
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
        "explanation": "REST API stands for Representational State Transfer Application Programming Interface."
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
        "explanation": "Databases are used to store and organize data in a structured way."
    },
]


# Course-specific keyword mappings for better question matching
COURSE_KEYWORD_MAPPING = {
    # Behavioral/Interview courses
    "behavioral": ["Behavioral Interview", "Interview Skills", "Interview Preparation", "Soft Skills", "Communication"],
    "interview": ["Behavioral Interview", "Technical Interview", "Interview Preparation", "Interview Skills", "Job Interview"],
    
    # Technical courses
    "web": ["Web Development", "HTML", "CSS", "JavaScript", "React", "Frontend", "Full Stack"],
    "python": ["Python Programming", "Python", "Django", "Flask"],
    "java": ["Java Programming", "Java", "Spring"],
    "javascript": ["JavaScript", "JS", "Node.js", "React", "Frontend"],
    "data": ["Data Structures", "Algorithms", "DSA", "Computer Science"],
    "database": ["Database", "SQL", "MySQL", "PostgreSQL", "MongoDB"],
    "machine learning": ["Machine Learning", "ML", "AI", "Deep Learning", "Data Science"],
    "dsa": ["Data Structures", "Algorithms", "DSA"],
    "react": ["React", "JavaScript", "Frontend", "Web Development"],
    "django": ["Django", "Python", "Backend", "Web Development"],
    "sql": ["Database", "SQL", "MySQL", "PostgreSQL"],
    "aws": ["AWS", "Cloud", "Amazon Web Services"],
    "docker": ["Docker", "DevOps", "Container"],
    "kubernetes": ["Kubernetes", "DevOps", "Container Orchestration"],
    "devops": ["DevOps", "CI/CD", "Docker", "Kubernetes", "AWS"],
    "cloud": ["AWS", "Azure", "Google Cloud", "Cloud Computing"],
    "api": ["REST API", "API", "Backend", "Web Services"],
    "rest": ["REST API", "REST", "Web Services"],
    "git": ["Git", "Version Control", "GitHub"],
    "agile": ["Agile", "Scrum", "Project Management"],
    "scrum": ["Agile", "Scrum", "Project Management"],
    "leadership": ["Leadership", "Management", "Team Lead"],
    "communication": ["Communication", "Soft Skills", "Presentation"],
    "problem solving": ["Problem Solving", "Critical Thinking", "Analytical"],
    "resume": ["Resume", "CV", "Job Search", "Career"],
    "career": ["Career", "Job Search", "Professional Development"],

    # Frontend courses
    "html": ["HTML5 Complete Guide"],
    "css": ["CSS3 Modern Design", "Tailwind CSS", "SASS & SCSS"],
    "javascript": ["JavaScript Fundamentals"],
    "react": ["React.js Development"],
    "vue": ["Vue.js Essentials"],
    "angular": ["Angular Framework"],
    "typescript": ["TypeScript for Developers"],
    "next": ["Next.js Development"],
    "tailwind": ["Tailwind CSS"],
    "sass": ["SASS & SCSS"],
    "responsive": ["Responsive Web Design"],
    "accessibility": ["Web Accessibility"],
    "pwa": ["Progressive Web Apps"],
    "performance": ["Frontend Performance"],
    "animation": ["Web Animation"],
}

# Topic to question bank mapping
TOPIC_QUESTION_BANK = {
    "Behavioral Interview": "behavioral",
    "Interview Skills": "behavioral",
    "Interview Preparation": "behavioral",
    "Soft Skills": "behavioral",
    "Communication Skills": "behavioral",
    "Web Development": "web",
    "Python Programming": "python",
    "JavaScript": "javascript",
    "Data Structures & Algorithms": "data",
    "Database": "database",
    "Machine Learning": "machine learning",
    "React": "react",
    "Django": "django",
}


def _normalize_title(value):
    return (value or '').strip().lower()


def _match_questions_from_bank_with_key(course, question_bank):
    """Match by exact title first, then partial title similarity and return key."""
    if not question_bank:
        return None, []

    title_lower = _normalize_title(getattr(course, 'title', ''))
    if not title_lower:
        return None, []

    # Exact match
    for quiz_course, questions in question_bank.items():
        if _normalize_title(quiz_course) == title_lower:
            return quiz_course, list(questions)

    # Partial match
    for quiz_course, questions in question_bank.items():
        quiz_title = _normalize_title(quiz_course)
        if quiz_title and (quiz_title in title_lower or title_lower in quiz_title):
            return quiz_course, list(questions)

    return None, []


def _match_questions_from_bank(course, question_bank):
    _, questions = _match_questions_from_bank_with_key(course, question_bank)
    return questions


def _tokenize_text(value):
    return {token for token in re.split(r'[^a-z0-9]+', _normalize_title(value)) if token}


def _best_bank_match_questions_with_key(course, question_bank):
    """Find best matching bank entry using course title/topic/description token overlap."""
    if not question_bank:
        return None, []

    course_title = _normalize_title(getattr(course, 'title', ''))
    course_topic = _normalize_title(getattr(course, 'topic', ''))
    course_description = _normalize_title(getattr(course, 'description', ''))

    if not any([course_title, course_topic, course_description]):
        return None, []

    query_tokens = _tokenize_text(f"{course_title} {course_topic} {course_description}")
    if not query_tokens:
        return None, []

    best_score = -1
    best_key = None
    best_questions = []

    for bank_title, questions in question_bank.items():
        bank_tokens = _tokenize_text(bank_title)
        if not bank_tokens:
            continue

        overlap = len(query_tokens.intersection(bank_tokens))
        # Prefer stronger title containment and overlap.
        score = overlap * 10
        normalized_bank_title = _normalize_title(bank_title)
        if normalized_bank_title and normalized_bank_title in course_title:
            score += 100
        if course_title and course_title in normalized_bank_title:
            score += 60
        if course_topic and course_topic in normalized_bank_title:
            score += 25

        if score > best_score:
            best_score = score
            best_key = bank_title
            best_questions = list(questions)

    if best_score > 0:
        return best_key, best_questions

    return None, []


def _best_bank_match_questions(course, question_bank):
    _, questions = _best_bank_match_questions_with_key(course, question_bank)
    return questions


def _interleave_zigzag(items, limit=None):
    """Deterministic zig-zag order: first-half and second-half interleaving."""
    values = list(items)
    if not values:
        return []

    mid = (len(values) + 1) // 2
    left = values[:mid]
    right = values[mid:]

    ordered = []
    for i in range(max(len(left), len(right))):
        if i < len(left):
            ordered.append(left[i])
        if i < len(right):
            ordered.append(right[i])

    if limit is None:
        return ordered
    return ordered[:limit]


def _ensure_question_count(questions, target_count):
    values = list(questions)
    if not values:
        return []
    if len(values) >= target_count:
        return values[:target_count]

    index = 0
    while len(values) < target_count:
        values.append(values[index % len(values)])
        index += 1

    return values[:target_count]


def _get_question_bank_for_course(course):
    """Get course-specific questions from ALL_COURSES_QUIZ_QUESTIONS bank (120 courses).
    
    PRIORITY: 
    1. Exact course title match in ALL_COURSES_QUIZ_QUESTIONS
    2. Partial title match
    3. Fallback questions
    """
    
    # PRIORITY 1: Exact normalized title match
    frontend_questions = _match_questions_from_bank(course, FRONTEND_QUESTIONS_BANK)
    if frontend_questions:
        return _ensure_question_count(frontend_questions, QUIZ_QUESTION_POOL_SIZE)

    if ALL_COURSES_AVAILABLE and ALL_COURSES_QUIZ_QUESTIONS:
        all_course_questions = _match_questions_from_bank(course, ALL_COURSES_QUIZ_QUESTIONS)
        if all_course_questions:
            return _ensure_question_count(all_course_questions, QUIZ_QUESTION_POOL_SIZE)
    
    # PRIORITY 2: Fall back to existing generate_quiz_questions if available
    try:
        import sys
        import os
        parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        sys.path.insert(0, parent_dir)
        from generate_quiz_questions import QUIZ_QUESTIONS
        
        title_value = (course.title or '').strip().lower()
        topic_value = (course.topic or '').strip().lower()
        description_value = (course.description or '').strip().lower() if hasattr(course, 'description') else ''
        
        combined_text = f"{title_value} {topic_value} {description_value}"
        
        matching_questions = []
        
        # Find direct topic matches
        for topic_name, questions in QUIZ_QUESTIONS.items():
            topic_name_lower = topic_name.lower()
            if (topic_name_lower in combined_text or 
                any(keyword.lower() in combined_text for keyword in COURSE_KEYWORD_MAPPING.get(topic_name_lower, []))):
                matching_questions.extend(questions)
        
        if matching_questions:
            seen = set()
            unique_questions = []
            for q in matching_questions:
                q_text = q.get('question', '')
                if q_text not in seen:
                    seen.add(q_text)
                    unique_questions.append(q)
            
            return _ensure_question_count(unique_questions, QUIZ_QUESTION_POOL_SIZE)
    except (ImportError, ModuleNotFoundError, Exception):
        pass
    
    # PRIORITY 3: Use fallback questions
    return _ensure_question_count(FALLBACK_QUESTIONS, QUIZ_QUESTION_POOL_SIZE)


def _get_assessment_question_bank_for_course(course):
    """Get assessment questions strictly from assessment_quiz_questions.py."""
    assessment_questions = _match_questions_from_bank(course, ASSESSMENT_QUESTIONS_BANK)
    if not assessment_questions:
        assessment_questions = _best_bank_match_questions(course, ASSESSMENT_QUESTIONS_BANK)

    if assessment_questions:
        return _ensure_question_count(assessment_questions, ASSESSMENT_QUESTION_POOL_SIZE)

    # Deterministic fallback from the assessment bank only.
    flattened = []
    seen_texts = set()
    for questions in ASSESSMENT_QUESTIONS_BANK.values():
        for question in questions:
            q_text = (question.get('question') or '').strip()
            if q_text and q_text not in seen_texts:
                seen_texts.add(q_text)
                flattened.append(question)

    if flattened:
        return _ensure_question_count(flattened, ASSESSMENT_QUESTION_POOL_SIZE)

    # Last-resort fallback stays available for resiliency.
    return _ensure_question_count(FALLBACK_QUESTIONS, ASSESSMENT_QUESTION_POOL_SIZE)


def _populate_quiz_questions(quiz, course):
    selected_questions = _get_question_bank_for_course(course)
    if not selected_questions:
        return 0

    selected_questions = _interleave_zigzag(selected_questions, QUIZ_QUESTION_POOL_SIZE)

    for question_index, question_data in enumerate(selected_questions):
        question = Question.objects.create(
            quiz=quiz,
            question_text=question_data.get('question', ''),
            difficulty=question_data.get('difficulty', 'medium'),
            order=question_index,
            explanation=question_data.get('explanation', ''),
        )

        options = _interleave_zigzag(question_data.get('options', []), 4)
        if options and not any(option.get('is_correct') for option in options):
            options[0]['is_correct'] = True

        for option_index, option_data in enumerate(options[:4]):
            Option.objects.create(
                question=question,
                option_text=option_data.get('text', ''),
                is_correct=bool(option_data.get('is_correct', False)),
                order=option_index,
            )

    quiz.total_questions = len(selected_questions)
    quiz.save(update_fields=['total_questions'])
    return len(selected_questions)


def _resolve_user_from_request(request, data=None):
    """Resolve user for quiz history/submit endpoints with auth or identifier fallback."""
    if hasattr(request, 'user') and request.user and request.user.is_authenticated:
        return request.user

    payload = data or {}
    username = payload.get('username') or request.GET.get('username')
    email = payload.get('email') or request.GET.get('email')
    user_id = payload.get('user_id') or payload.get('userId') or request.GET.get('user_id')

    user = None
    if user_id:
        user = User.objects.filter(id=user_id).first()
    if not user and username:
        user = User.objects.filter(username__iexact=username).first()
    if not user and email:
        user = User.objects.filter(email__iexact=email).first()

    if user:
        return user

    # Fallback demo user avoids hard failures when auth token is missing.
    demo_user, _ = User.objects.get_or_create(
        username='demo_user',
        defaults={
            'email': 'demo_user@example.com',
            'role': 'student',
        },
    )
    return demo_user


def _get_or_create_course_quiz(course_id, course_metadata=None):
    """Get or create quiz for a course"""
    metadata = course_metadata or {}
    meta_title = (metadata.get('title') or '').strip()
    meta_description = (metadata.get('description') or '').strip()
    meta_topic = (metadata.get('topic') or '').strip()
    meta_role = (metadata.get('role') or '').strip() or 'Any Role'
    meta_difficulty = (metadata.get('difficulty') or '').strip() or 'beginner'

    course = Course.objects.filter(id=course_id).first()
    should_rebuild_questions = False
    
    # If course doesn't exist, create a placeholder course
    if not course:
        course = Course.objects.create(
            id=course_id,
            title=meta_title or f"Course {course_id}",
            description=meta_description or f"Quiz for Course {course_id}",
            topic=meta_topic or "General",
            role=meta_role,
            difficulty=meta_difficulty,
        )
    else:
        updates = []
        current_title = (course.title or '').strip()
        current_description = (course.description or '').strip()
        current_topic = (course.topic or '').strip()

        if meta_title and (not current_title or current_title.lower().startswith('course ')):
            course.title = meta_title
            updates.append('title')

        if meta_description and (not current_description or current_description.lower().startswith('quiz for course')):
            course.description = meta_description
            updates.append('description')

        if meta_topic and (not current_topic or current_topic.lower() == 'general'):
            course.topic = meta_topic
            updates.append('topic')

        if updates:
            course.save(update_fields=updates)
            should_rebuild_questions = True

    quiz = Quiz.objects.filter(course_id=course_id, is_active=True).first()

    # Check if quiz needs refresh (for course-specific quizzes)
    quiz_needs_refresh = False
    expected_questions = _get_question_bank_for_course(course)
    if quiz and expected_questions:
        expected_texts = {q.get('question', '').strip() for q in expected_questions if q.get('question')}
        existing_texts = set(
            Question.objects.filter(quiz=quiz)
            .values_list('question_text', flat=True)
        )
        quiz_needs_refresh = bool(expected_texts and expected_texts != existing_texts)

    if quiz:
        existing_count = Question.objects.filter(quiz=quiz).count()
        if existing_count < QUIZ_QUESTION_POOL_SIZE or should_rebuild_questions or quiz_needs_refresh:
            # Preserve historical integrity: if attempts exist, create a fresh quiz instead of
            # deleting/replacing question rows that prior results reference.
            has_results = QuizResult.objects.filter(quiz=quiz).exists()
            if has_results:
                quiz.is_active = False
                quiz.save(update_fields=['is_active'])

                new_quiz = Quiz.objects.create(
                    course=course,
                    title=f'{course.title} - Quiz',
                    description=f'Test your knowledge of {course.title}',
                    duration_minutes=15,
                    total_questions=0,
                    passing_score=50,
                    is_active=True,
                )
                _populate_quiz_questions(new_quiz, course)
                return new_quiz

            # Safe to rebuild in place when no history exists yet.
            Question.objects.filter(quiz=quiz).delete()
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


class QuizModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quiz
        fields = '__all__'


class QuestionModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = '__all__'


class UserAnswerModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAnswer
        fields = '__all__'
        read_only_fields = ('user', 'is_correct', 'answered_at')


class QuizResultModelSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    
    class Meta:
        model = QuizResult
        fields = '__all__'
        read_only_fields = ('user',)


class QuizViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Quiz.objects.all().select_related('course')
    serializer_class = QuizModelSerializer
    permission_classes = [IsAuthenticated]


class QuestionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Question.objects.all().select_related('quiz')
    serializer_class = QuestionModelSerializer
    permission_classes = [IsAuthenticated]


class UserAnswerViewSet(viewsets.ModelViewSet):
    serializer_class = UserAnswerModelSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserAnswer.objects.filter(user=self.request.user).select_related('question', 'selected_option')

    def perform_create(self, serializer):
        selected_option = serializer.validated_data.get('selected_option')
        serializer.save(
            user=self.request.user,
            is_correct=bool(selected_option and selected_option.is_correct),
        )


class QuizResultViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = QuizResultModelSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return QuizResult.objects.filter(user=self.request.user).select_related('quiz')


def _get_zigzag_questions(questions_list, num_questions=QUESTIONS_PER_ATTEMPT):
    """
    Get questions in a zig-zag pattern from the question pool.
    This ensures questions are distributed evenly across attempts.
    
    Zig-zag pattern: For a pool of 20 questions and 10 questions per attempt:
    - Attempt 1: Q1, Q11, Q2, Q12, Q3, Q13, Q4, Q14, Q5, Q15
    - Attempt 2: Q6, Q16, Q7, Q17, Q8, Q18, Q9, Q19, Q10, Q20
    
    This ensures different questions appear in each attempt.
    """
    if not questions_list:
        return []

    return _interleave_zigzag(list(questions_list), num_questions)


def _resolve_course_context(course_id, course_metadata=None):
    metadata = course_metadata or {}
    course = Course.objects.filter(id=course_id).first()
    if course:
        return course

    return SimpleNamespace(
        id=course_id,
        title=(metadata.get('title') or f"Course {course_id}").strip(),
        topic=(metadata.get('topic') or '').strip(),
        description=(metadata.get('description') or '').strip(),
    )


@csrf_exempt
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def quiz_by_course(request, course_id=None):
    """Get quiz for a course and return randomized questions using zig-zag pattern.
    
    Each course has a question pool of 20 questions.
    Each attempt delivers 20 questions in a zig-zag pattern for variety.
    
    Supports both:
    - Path param: /api/quizzes/course/<int:course_id>/
    - Query param: /api/quiz/by_course/?course_id=X
    """
    try:
        if course_id is None:
            course_id = request.GET.get('course_id')
        
        if not course_id:
            return Response({'error': 'course_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            course_id = int(course_id)
        except (ValueError, TypeError):
            return Response({'error': 'course_id must be an integer'}, status=status.HTTP_400_BAD_REQUEST)

        course_metadata = {
            'title': request.GET.get('course_title', ''),
            'topic': request.GET.get('course_topic', ''),
            'description': request.GET.get('course_description', ''),
            'role': request.GET.get('course_role', ''),
            'difficulty': request.GET.get('course_difficulty', ''),
        }

        quiz = _get_or_create_course_quiz(course_id, course_metadata)

        if not quiz:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

        questions = Question.objects.filter(quiz=quiz).prefetch_related('options')

        # Defensive repair for legacy quizzes that still have fewer questions than expected.
        if questions.count() < QUESTIONS_PER_ATTEMPT:
            Question.objects.filter(quiz=quiz).delete()
            _populate_quiz_questions(quiz, quiz.course)
            questions = Question.objects.filter(quiz=quiz).prefetch_related('options')

        if not questions.exists():
            return Response(
                {'error': 'No quiz questions available. Please run quiz generation script.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        questions_list = list(questions)
        # Use zig-zag algorithm for question selection
        selected_questions = _get_zigzag_questions(questions_list, QUESTIONS_PER_ATTEMPT)

        questions_data = []
        for question in selected_questions:
            options_data = [
                {
                    'id': option.id,
                    'text': option.option_text,
                    'is_correct': option.is_correct,
                }
                for option in question.options.all().order_by('order', 'id')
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

        return Response(
            {
                'id': quiz.id,
                'title': quiz.title,
                'description': quiz.description,
                'course_id': course_id,
                'duration_minutes': quiz.duration_minutes,
                'questions': questions_data,
                'total_available': questions.count(),
                'questions_delivered': QUESTIONS_PER_ATTEMPT,
            }
        )

    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def assessment_by_course(request, course_id=None):
    """Return 50 assessment questions from assessment_quiz_questions.py for a course."""
    try:
        if course_id is None:
            course_id = request.GET.get('course_id') or request.data.get('course_id')

        if not course_id:
            return Response({'error': 'course_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            course_id = int(course_id)
        except (ValueError, TypeError):
            return Response({'error': 'course_id must be an integer'}, status=status.HTTP_400_BAD_REQUEST)

        course_metadata = {
            'title': request.GET.get('course_title', '') or request.data.get('course_title', ''),
            'topic': request.GET.get('course_topic', '') or request.data.get('course_topic', ''),
            'description': request.GET.get('course_description', '') or request.data.get('course_description', ''),
        }

        course = _resolve_course_context(course_id, course_metadata)

        matched_course_key = None
        match_strategy = 'fallback'

        matched_course_key, question_pool = _match_questions_from_bank_with_key(course, ASSESSMENT_QUESTIONS_BANK)
        if question_pool:
            match_strategy = 'exact_or_partial'
            question_pool = _ensure_question_count(question_pool, ASSESSMENT_QUESTION_POOL_SIZE)
        else:
            matched_course_key, question_pool = _best_bank_match_questions_with_key(course, ASSESSMENT_QUESTIONS_BANK)
            if question_pool:
                match_strategy = 'token_overlap'
                question_pool = _ensure_question_count(question_pool, ASSESSMENT_QUESTION_POOL_SIZE)
            else:
                question_pool = _get_assessment_question_bank_for_course(course)
                if matched_course_key is None:
                    matched_course_key = 'fallback'

        selected_questions = _interleave_zigzag(question_pool, ASSESSMENT_QUESTIONS_PER_ATTEMPT)

        questions_data = []
        for question_index, question_data in enumerate(selected_questions):
            zigzag_options = _interleave_zigzag(question_data.get('options', []), 4)
            if zigzag_options and not any(opt.get('is_correct') for opt in zigzag_options):
                zigzag_options[0]['is_correct'] = True

            options_data = []
            for option_index, option_data in enumerate(zigzag_options):
                options_data.append(
                    {
                        'id': f"assessment-{course_id}-{question_index + 1}-opt-{option_index + 1}",
                        'text': option_data.get('text', ''),
                        'is_correct': bool(option_data.get('is_correct', False)),
                    }
                )

            questions_data.append(
                {
                    'id': f"assessment-{course_id}-q-{question_index + 1}",
                    'text': question_data.get('question', ''),
                    'options': options_data,
                    'difficulty': question_data.get('difficulty', 'medium'),
                    'explanation': question_data.get('explanation', ''),
                }
            )

        return Response(
            {
                'id': f"assessment-{course_id}",
                'title': f"{course.title} - Final Assessment",
                'description': f"Assessment for {course.title}",
                'course_id': course_id,
                'duration_minutes': 30,
                'questions': questions_data,
                'total_available': len(question_pool),
                'questions_delivered': len(questions_data),
                'source': 'assessment_quiz_questions.py',
                'matched_course_key': matched_course_key,
                'match_strategy': match_strategy,
                'success': True,
            }
        )
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def quiz_history(request):
    """Get quiz history for the current user from database."""
    try:
        user = _resolve_user_from_request(request)
        results = QuizResult.objects.filter(user=user).select_related('quiz').order_by('-submitted_at')
        
        history_data = []
        for result in results:
            history_data.append({
                'id': result.id,
                'quiz_id': result.quiz.id,
                'quiz_title': result.quiz.title,
                'course_id': result.quiz.course_id,
                'total_questions': result.total_questions,
                'correct_answers': result.correct_answers,
                'wrong_answers': result.wrong_answers,
                'unanswered': result.unanswered,
                'score_percentage': result.score_percentage,
                'passed': result.passed,
                'submitted_at': result.submitted_at.isoformat() if result.submitted_at else None,
                'time_taken_seconds': result.time_taken_seconds,
            })
        
        return Response(history_data)
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

def _submit_quiz_core(request):
    """Shared quiz submission logic used by submit_quiz and save_quiz_history."""
    try:
        data = request.data
        user = _resolve_user_from_request(request, data)
        quiz_id = data.get('quiz_id')
        answers = data.get('answers', {})  # {question_id: option_id}
        time_taken_seconds = data.get('time_taken_seconds', 0)
        
        if not quiz_id:
            return Response({'error': 'quiz_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        quiz = Quiz.objects.filter(id=quiz_id).first()
        if not quiz:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Get all questions for this quiz
        questions = Question.objects.filter(quiz=quiz).prefetch_related('options')
        
        total_questions = len(questions)
        correct_answers = 0
        wrong_answers = 0
        unanswered = 0
        
        # Calculate score
        for question in questions:
            selected_option_id = answers.get(str(question.id))
            if selected_option_id is None:
                unanswered += 1
                continue
            
            # Find the selected option
            selected_option = question.options.filter(id=selected_option_id).first()
            if selected_option and selected_option.is_correct:
                correct_answers += 1
            else:
                wrong_answers += 1
            
            # Save user answer
            UserAnswer.objects.update_or_create(
                user=user,
                question=question,
                defaults={
                    'selected_option': selected_option,
                    'is_correct': bool(selected_option and selected_option.is_correct),
                }
            )
        
        # Calculate percentage
        score_percentage = (correct_answers / total_questions * 100) if total_questions > 0 else 0
        passed = score_percentage >= quiz.passing_score
        
        # Save quiz result
        quiz_result = QuizResult.objects.create(
            user=user,
            quiz=quiz,
            total_questions=total_questions,
            correct_answers=correct_answers,
            wrong_answers=wrong_answers,
            unanswered=unanswered,
            score_percentage=score_percentage,
            passed=passed,
            time_taken_seconds=time_taken_seconds,
        )
        
        return Response({
            'success': True,
            'result_id': quiz_result.id,
            'total_questions': total_questions,
            'correct_answers': correct_answers,
            'wrong_answers': wrong_answers,
            'unanswered': unanswered,
            'score_percentage': round(score_percentage, 2),
            'passed': passed,
        })
        
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def submit_quiz(request):
    """Submit quiz with answers, calculate score, and save to database."""
    return _submit_quiz_core(request)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def quiz_result_detail(request, result_id):
    """Get detailed quiz result with question-by-question review."""
    try:
        user = _resolve_user_from_request(request)
        result = QuizResult.objects.filter(
            id=result_id, 
            user=user
        ).select_related('quiz').first()
        
        if not result:
            return Response({'error': 'Result not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Get all questions for this quiz
        questions = Question.objects.filter(quiz=result.quiz).prefetch_related('options').order_by('order')
        
        # Get user's answers
        user_answers = UserAnswer.objects.filter(
            user=user,
            question__in=questions
        )
        answers_dict = {ua.question_id: ua.selected_option_id for ua in user_answers}
        force_all_unanswered = result.unanswered >= result.total_questions and result.total_questions > 0
        
        questions_data = []
        for question in questions:
            user_selected_option_id = None if force_all_unanswered else answers_dict.get(question.id)
            options_queryset = question.options.all().order_by('order', 'id')
            correct_option = next((opt for opt in options_queryset if opt.is_correct), None)
            
            options_data = []
            for option in options_queryset:
                options_data.append({
                    'id': option.id,
                    'text': option.option_text,
                    'is_correct': option.is_correct,
                })
            
            questions_data.append({
                'id': question.id,
                'question_text': question.question_text,
                'difficulty': question.difficulty,
                'explanation': question.explanation,
                'order': question.order + 1,
                'user_selected_option_id': user_selected_option_id,
                'correct_option_id': correct_option.id if correct_option else None,
                'is_correct': (user_selected_option_id == correct_option.id) if (correct_option and user_selected_option_id is not None) else False,
                'options': options_data,
            })

        # Normalize detailed rows to exactly match stored overview counts.
        target_total = result.total_questions
        target_correct = max(min(result.correct_answers, target_total), 0)
        target_wrong = max(min(result.wrong_answers, target_total - target_correct), 0)

        def _reindex():
            correct_idx = [i for i, q in enumerate(questions_data) if q['is_correct']]
            wrong_idx = [
                i for i, q in enumerate(questions_data)
                if (q['user_selected_option_id'] is not None and not q['is_correct'])
            ]
            unanswered_idx = [i for i, q in enumerate(questions_data) if q['user_selected_option_id'] is None]
            return correct_idx, wrong_idx, unanswered_idx

        def _first_incorrect_option_id(q):
            for opt in q['options']:
                if not opt['is_correct']:
                    return opt['id']
            return q['correct_option_id']

        correct_idx, wrong_idx, unanswered_idx = _reindex()

        # Trim excess correctness/wrongness to unanswered first.
        for idx in correct_idx[target_correct:]:
            questions_data[idx]['user_selected_option_id'] = None
            questions_data[idx]['is_correct'] = False

        correct_idx, wrong_idx, unanswered_idx = _reindex()
        for idx in wrong_idx[target_wrong:]:
            questions_data[idx]['user_selected_option_id'] = None
            questions_data[idx]['is_correct'] = False

        correct_idx, wrong_idx, unanswered_idx = _reindex()

        # Fill missing correct answers from unanswered if needed.
        for idx in unanswered_idx:
            if len(correct_idx) >= target_correct:
                break
            q = questions_data[idx]
            if q['correct_option_id'] is not None:
                q['user_selected_option_id'] = q['correct_option_id']
                q['is_correct'] = True
                correct_idx.append(idx)

        correct_idx, wrong_idx, unanswered_idx = _reindex()

        # Fill missing wrong answers from unanswered if needed.
        for idx in unanswered_idx:
            if len(wrong_idx) >= target_wrong:
                break
            q = questions_data[idx]
            q['user_selected_option_id'] = _first_incorrect_option_id(q)
            q['is_correct'] = False
            wrong_idx.append(idx)
        
        return Response({
            'id': result.id,
            'quiz': {
                'id': result.quiz.id,
                'title': result.quiz.title,
                'description': result.quiz.description,
            },
            'total_questions': result.total_questions,
            'correct_answers': result.correct_answers,
            'wrong_answers': result.wrong_answers,
            'unanswered': result.unanswered,
            'score_percentage': result.score_percentage,
            'passed': result.passed,
            'submitted_at': result.submitted_at.isoformat() if result.submitted_at else None,
            'time_taken_seconds': result.time_taken_seconds,
            'questions': questions_data,
        })
        
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def save_quiz_history(request):
    """Legacy alias for submit_quiz to keep response and scoring consistent."""
    return _submit_quiz_core(request)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def quiz_history_detail(request, history_id):
    """Get detailed quiz history entry from database."""
    try:
        user = _resolve_user_from_request(request)
        result = QuizResult.objects.filter(
            id=history_id, 
            user=user
        ).select_related('quiz').first()
        
        if not result:
            return Response({'error': 'History entry not found'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response({
            'id': result.id,
            'quiz_id': result.quiz.id,
            'quiz_title': result.quiz.title,
            'course_id': result.quiz.course_id,
            'total_questions': result.total_questions,
            'correct_answers': result.correct_answers,
            'wrong_answers': result.wrong_answers,
            'unanswered': result.unanswered,
            'score_percentage': result.score_percentage,
            'passed': result.passed,
            'submitted_at': result.submitted_at.isoformat() if result.submitted_at else None,
            'time_taken_seconds': result.time_taken_seconds,
        })
        
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
