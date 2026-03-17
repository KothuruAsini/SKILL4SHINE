"""
Previous Year Questions API Views
Provides question bank, filters, and attempt storage
"""

import json
import logging
import re
from io import BytesIO
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from django.contrib.auth import get_user_model
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from .models import PreviousYearQuestion, PreviousYearAttempt

User = get_user_model()
logger = logging.getLogger(__name__)

SOURCE_PLATFORMS = [
    'LeetCode',
    'HackerRank',
    'GeeksforGeeks',
    'InterviewBit',
    'CodeChef',
    'Codeforces',
    'SPOJ',
]

COMPANIES = [
    'Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Adobe', 'Oracle', 'Salesforce', 'Uber',
    'Airbnb', 'NVIDIA', 'Intel', 'Cisco', 'Accenture', 'TCS', 'Infosys', 'Wipro', 'HCLTech', 'Capgemini',
    'Deloitte', 'PayPal', 'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Samsung', 'Siemens',
    'Qualcomm', 'Atlassian', 'Zoho',
]

ROLES = [
    'Software Engineer', 'SDE-1', 'Backend Developer', 'Frontend Developer',
    'Full Stack Developer', 'Data Analyst', 'QA Engineer', 'System Engineer',
]

CODING_TEMPLATES = [
    {
        'topic': 'Data Structures',
        'question_text': 'Given an array, find the longest subarray with sum exactly K and explain complexity.',
        'tags': ['arrays', 'prefix-sum', 'hashmap'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 35,
    },
    {
        'topic': 'Algorithms',
        'question_text': 'Detect cycles in a directed graph and return one valid cycle path.',
        'tags': ['graphs', 'dfs'],
        'difficulty': 'hard',
        'time_limit_minutes': 40,
    },
    {
        'topic': 'Dynamic Programming',
        'question_text': 'Find the minimum jumps to reach the end of an array.',
        'tags': ['dp', 'greedy'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 35,
    },
]

APTITUDE_TEMPLATES = [
    {
        'topic': 'Aptitude',
        'question_text': 'Solve a time-speed-distance train-platform problem with full calculation.',
        'tags': ['quant', 'time-speed-distance'],
        'difficulty': 'beginner',
        'time_limit_minutes': 15,
    },
    {
        'topic': 'Aptitude',
        'question_text': 'Solve a ratio and mixture adjustment question step by step.',
        'tags': ['ratio', 'mixtures'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 18,
    },
    {
        'topic': 'Aptitude',
        'question_text': 'Solve a work-and-time collaboration question with equation method.',
        'tags': ['time-work', 'quant'],
        'difficulty': 'beginner',
        'time_limit_minutes': 15,
    },
]

REASONING_TEMPLATES = [
    {
        'topic': 'Reasoning',
        'question_text': 'Solve a coding-decoding logical pattern question and explain the rule.',
        'tags': ['coding-decoding', 'pattern'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 14,
    },
    {
        'topic': 'Reasoning',
        'question_text': 'Solve a seating arrangement puzzle with constraints.',
        'tags': ['arrangement', 'logic'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 16,
    },
    {
        'topic': 'Reasoning',
        'question_text': 'Find the missing term in a number series and justify the pattern.',
        'tags': ['series', 'pattern-recognition'],
        'difficulty': 'beginner',
        'time_limit_minutes': 10,
    },
]

CORE_CONCEPT_TEMPLATES = [
    {
        'topic': 'Core Concepts',
        'question_text': 'Explain process vs thread with one practical backend example.',
        'tags': ['os', 'concurrency'],
        'difficulty': 'intermediate',
        'time_limit_minutes': 20,
    },
    {
        'topic': 'Core Concepts',
        'question_text': 'Explain normalization forms (1NF, 2NF, 3NF) with a sample schema.',
        'tags': ['dbms', 'normalization'],
        'difficulty': 'beginner',
        'time_limit_minutes': 18,
    },
    {
        'topic': 'Core Concepts',
        'question_text': 'Differentiate TCP and UDP with interview-oriented use cases.',
        'tags': ['computer-networks', 'transport-layer'],
        'difficulty': 'beginner',
        'time_limit_minutes': 15,
    },
]

QUESTION_TYPE_TEMPLATES = {
    'coding': CODING_TEMPLATES,
    'aptitude': APTITUDE_TEMPLATES,
    'reasoning': REASONING_TEMPLATES,
    'core_concepts': CORE_CONCEPT_TEMPLATES,
}


def _serialize_question(q):
    return {
        'id': q.id,
        'company': q.company,
        'role': q.role,
        'topic': q.topic,
        'difficulty': q.difficulty,
        'year': q.year,
        'question_text': q.question_text,
        'question_type': q.question_type,
        'tags': q.tags or [],
        'sample_answer': q.sample_answer,
        'time_limit_minutes': q.time_limit_minutes,
        'source_platforms': SOURCE_PLATFORMS,
    }


def _get_filters_from_request(request):
    return {
        'company': request.GET.get('company', '').strip(),
        'role': request.GET.get('role', '').strip(),
        'topic': request.GET.get('topic', '').strip(),
        'difficulty': request.GET.get('difficulty', '').strip(),
        'year': request.GET.get('year', '').strip(),
        'questionType': request.GET.get('questionType', '').strip(),
        'search': request.GET.get('search', '').strip(),
    }


def _question_matches_filters(question, filters):
    if filters['company'] and str(question.get('company', '')).lower() != filters['company'].lower():
        return False
    if filters['role'] and str(question.get('role', '')).lower() != filters['role'].lower():
        return False
    if filters['topic'] and str(question.get('topic', '')).lower() != filters['topic'].lower():
        return False
    if filters['difficulty'] and str(question.get('difficulty', '')).lower() != filters['difficulty'].lower():
        return False
    if filters['year'] and str(question.get('year', '')) != str(filters['year']):
        return False
    if filters['questionType'] and str(question.get('question_type', '')).lower() != filters['questionType'].lower():
        return False

    if filters['search']:
        search = filters['search'].lower()
        tags = [str(tag).lower() for tag in (question.get('tags') or [])]
        search_blob = ' '.join([
            str(question.get('question_text', '')).lower(),
            str(question.get('company', '')).lower(),
            str(question.get('role', '')).lower(),
            str(question.get('topic', '')).lower(),
            ' '.join(tags),
        ])
        if search not in search_blob:
            return False

    return True


def _curated_questions():
    generated = []
    types = ['coding', 'aptitude', 'reasoning', 'core_concepts']

    for company_index, company in enumerate(COMPANIES):
        role = ROLES[company_index % len(ROLES)]
        for type_index, question_type in enumerate(types):
            template_pool = QUESTION_TYPE_TEMPLATES[question_type]
            template = template_pool[(company_index + type_index) % len(template_pool)]
            year = 2018 + ((company_index + type_index) % 8)

            generated.append({
                'id': f"curated-{company.lower().replace(' ', '-')}-{question_type}-{company_index + 1}-{type_index + 1}",
                'company': company,
                'role': role,
                'topic': template['topic'],
                'difficulty': template['difficulty'],
                'year': year,
                'question_text': f"{template['question_text']} ({company} interview pattern)",
                'question_type': question_type,
                'tags': [
                    *(template.get('tags') or []),
                    company.lower().replace(' ', '-'),
                    'previous-year',
                ],
                'sample_answer': '',
                'time_limit_minutes': template['time_limit_minutes'],
                'source_platforms': SOURCE_PLATFORMS,
                'source': 'curated',
            })

    return generated


def _generate_questions_for_filters(filters, count=16):
    company_pool = [filters['company']] if filters['company'] else COMPANIES
    role_pool = [filters['role']] if filters['role'] else ROLES
    topic_pool = [filters['topic']] if filters['topic'] else ['Data Structures', 'Aptitude', 'Reasoning', 'Core Concepts']
    difficulty_pool = [filters['difficulty']] if filters['difficulty'] else ['beginner', 'intermediate', 'hard']
    year_pool = [filters['year']] if filters['year'] else ['2026', '2025', '2024', '2023', '2022']

    if filters['questionType']:
        type_pool = [filters['questionType']]
    else:
        type_pool = ['coding', 'aptitude', 'reasoning', 'core_concepts']

    generated = []
    index = 0
    for company in company_pool:
        for question_type in type_pool:
            role = role_pool[index % len(role_pool)]
            topic = topic_pool[index % len(topic_pool)]
            difficulty = difficulty_pool[index % len(difficulty_pool)]
            year = year_pool[index % len(year_pool)]

            focus = f" Focus keyword: {filters['search']}." if filters['search'] else ''
            question_text = (
                f"{question_type.replace('_', ' ').title()} interview question for {company} ({role}) on {topic}."
                f" Provide a structured solution and explain trade-offs.{focus}"
            )

            generated.append({
                'id': f"generated-{company.lower().replace(' ', '-')}-{question_type}-{index + 1}",
                'company': company,
                'role': role,
                'topic': topic,
                'difficulty': difficulty,
                'year': int(year),
                'question_text': question_text,
                'question_type': question_type,
                'tags': ['generated', 'filter-based', company.lower().replace(' ', '-')],
                'sample_answer': '',
                'time_limit_minutes': 40 if question_type == 'coding' else 20,
                'source_platforms': SOURCE_PLATFORMS,
                'source': 'generated',
            })

            index += 1
            if len(generated) >= count:
                return generated

    return generated


def _fallback_questions():
    return _curated_questions()[:24]


def _resolve_questions(filters, limit=None, auto_generate=True):
    query = Q()
    if filters['company']:
        query &= Q(company__iexact=filters['company'])
    if filters['role']:
        query &= Q(role__iexact=filters['role'])
    if filters['topic']:
        query &= Q(topic__iexact=filters['topic'])
    if filters['difficulty']:
        query &= Q(difficulty=filters['difficulty'])
    if filters['year']:
        query &= Q(year=filters['year'])
    if filters['questionType']:
        query &= Q(question_type=filters['questionType'])
    if filters['search']:
        search_value = filters['search']
        query &= (
            Q(question_text__icontains=search_value)
            | Q(company__icontains=search_value)
            | Q(role__icontains=search_value)
            | Q(topic__icontains=search_value)
        )

    db_questions = list(PreviousYearQuestion.objects.filter(query))
    question_list = [_serialize_question(q) for q in db_questions]

    if not question_list:
        curated_filtered = [
            q for q in _fallback_questions()
            if _question_matches_filters(q, filters)
        ]
        if curated_filtered:
            question_list = curated_filtered
            source = 'curated'
            message = 'Serving curated company-wise previous year questions.'
        elif auto_generate:
            question_list = _generate_questions_for_filters(filters, count=16)
            source = 'generated'
            message = 'Generated questions for selected filters because exact matches were not available.'
        else:
            source = 'empty'
            message = 'No questions found for selected filters.'
    else:
        source = 'database'
        message = 'Serving questions from database.'

    if limit:
        try:
            question_list = question_list[:int(limit)]
        except ValueError:
            pass

    return question_list, source, message


def _safe_filename(value):
    return re.sub(r'[^a-zA-Z0-9-_]+', '-', value.strip().lower()).strip('-') or 'previous-questions'


def _draw_wrapped_lines(pdf, text, x, y, max_chars=95, line_gap=14):
    words = str(text or '').split()
    if not words:
        return y - line_gap

    current = []
    for word in words:
        trial = ' '.join(current + [word])
        if len(trial) <= max_chars:
            current.append(word)
        else:
            pdf.drawString(x, y, ' '.join(current))
            y -= line_gap
            current = [word]
    if current:
        pdf.drawString(x, y, ' '.join(current))
        y -= line_gap
    return y


@csrf_exempt
def get_previous_year_questions(request):
    """List previous year questions with filters"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        filters = _get_filters_from_request(request)
        limit = request.GET.get('limit')
        auto_generate = request.GET.get('autoGenerate', 'true').lower() != 'false'

        question_list, source, message = _resolve_questions(filters, limit=limit, auto_generate=auto_generate)

        return JsonResponse({
            'success': True,
            'questions': question_list,
            'total': len(question_list),
            'source': source,
            'message': message,
            'platforms_supported': SOURCE_PLATFORMS,
        })
    except Exception as e:
        logger.error(f"Error getting previous year questions: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def export_previous_year_questions_pdf(request):
    """Export previous year questions as server-generated PDF using selected filters."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        filters = _get_filters_from_request(request)
        limit = request.GET.get('limit')
        auto_generate = request.GET.get('autoGenerate', 'true').lower() != 'false'

        questions, source, _ = _resolve_questions(filters, limit=limit, auto_generate=auto_generate)
        if not questions:
            return JsonResponse({'error': 'No questions found for selected filters.'}, status=404)

        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4

        left = 0.7 * inch
        y = height - 0.8 * inch

        pdf.setTitle('Previous Year Interview Questions')
        pdf.setFont('Helvetica-Bold', 14)
        pdf.drawString(left, y, 'Previous Year Interview Questions - Company Wise')
        y -= 18

        pdf.setFont('Helvetica', 10)
        selected_company = filters['company'] or 'All Companies'
        selected_type = filters['questionType'] or 'All Types'
        pdf.drawString(left, y, f"Company: {selected_company} | Type: {selected_type} | Total: {len(questions)}")
        y -= 14
        pdf.drawString(left, y, f"Source: {source} | Platforms: {', '.join(SOURCE_PLATFORMS)}")
        y -= 22

        for idx, q in enumerate(questions, start=1):
            if y < 120:
                pdf.showPage()
                y = height - 0.8 * inch

            pdf.setFont('Helvetica-Bold', 11)
            y = _draw_wrapped_lines(pdf, f"{idx}. {q.get('company')} - {q.get('role')} ({q.get('year')})", left, y)

            pdf.setFont('Helvetica', 10)
            y = _draw_wrapped_lines(
                pdf,
                f"Type: {str(q.get('question_type', '')).replace('_', ' ')} | Topic: {q.get('topic')} | Difficulty: {q.get('difficulty')}",
                left,
                y,
            )
            y = _draw_wrapped_lines(pdf, f"Question: {q.get('question_text')}", left, y)

            tags = q.get('tags') or []
            if tags:
                y = _draw_wrapped_lines(pdf, f"Tags: {', '.join(tags)}", left, y)

            y -= 8
            pdf.line(left, y, width - left, y)
            y -= 12

        pdf.save()
        buffer.seek(0)

        filename_scope = filters['company'] or 'all-companies'
        filename = f"{_safe_filename(filename_scope)}-previous-year-questions.pdf"

        response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
    except Exception as e:
        logger.error(f"Error exporting previous year questions PDF: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def get_previous_year_filters(request):
    """Get distinct filter values"""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        db_companies = list(PreviousYearQuestion.objects.values_list('company', flat=True).distinct())
        db_roles = list(PreviousYearQuestion.objects.values_list('role', flat=True).distinct())
        db_topics = list(PreviousYearQuestion.objects.values_list('topic', flat=True).distinct())
        db_years = list(PreviousYearQuestion.objects.values_list('year', flat=True).distinct())
        db_difficulties = list(PreviousYearQuestion.objects.values_list('difficulty', flat=True).distinct())
        db_types = list(PreviousYearQuestion.objects.values_list('question_type', flat=True).distinct())

        curated = _fallback_questions()
        companies = sorted({*db_companies, *(q['company'] for q in curated)})
        roles = sorted({*db_roles, *(q['role'] for q in curated)})
        topics = sorted({*db_topics, *(q['topic'] for q in curated)})
        years = sorted({*db_years, *(q['year'] for q in curated)}, reverse=True)
        difficulties = sorted({*db_difficulties, *(q['difficulty'] for q in curated), 'beginner', 'intermediate', 'hard'})
        types = sorted({*db_types, *(q['question_type'] for q in curated), 'coding', 'aptitude', 'reasoning', 'core_concepts'})

        return JsonResponse({
            'success': True,
            'filters': {
                'companies': companies,
                'roles': roles,
                'topics': topics,
                'years': years,
                'difficulties': difficulties,
                'types': types,
            }
        })
    except Exception as e:
        logger.error(f"Error getting previous year filters: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def submit_previous_year_attempt(request):
    """Store user attempt for a previous year question"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        username = data.get('username')
        question_id = data.get('questionId')

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not question_id:
            return JsonResponse({'error': 'Question ID is required'}, status=400)

        if str(question_id).startswith('curated-') or str(question_id).startswith('generated-') or str(question_id).startswith('sample-'):
            return JsonResponse({
                'success': True,
                'message': 'Generated/curated question attempt received. No database question mapping required.',
                'attemptId': None,
                'stored': False,
            })

        user = User.objects.get(username=username)
        question = PreviousYearQuestion.objects.get(id=question_id)

        attempt = PreviousYearAttempt.objects.create(
            user=user,
            question=question,
            answer_text=data.get('answerText', ''),
            code_solution=data.get('codeSolution', ''),
            time_taken_seconds=data.get('timeTakenSeconds'),
        )

        return JsonResponse({
            'success': True,
            'message': 'Attempt saved successfully',
            'attemptId': attempt.id,
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except PreviousYearQuestion.DoesNotExist:
        return JsonResponse({'error': 'Question not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        logger.error(f"Error saving previous year attempt: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)
