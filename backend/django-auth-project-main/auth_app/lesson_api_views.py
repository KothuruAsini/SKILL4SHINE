from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.utils import timezone
from django.utils.html import escape
from django.db.models import Q
import json

from .models import (
    CustomUser,
    Course,
    CourseMaterial,
    CourseLessonProgress,
    CourseEnrollment,
    TheoryConcept,
)


def get_user_by_identifier(username=None, email=None, user_id=None):
    """Helper function to retrieve user by username, email, or user_id"""
    try:
        if user_id:
            return CustomUser.objects.get(id=user_id)
        elif email:
            return CustomUser.objects.get(email__iexact=email)
        elif username:
            return CustomUser.objects.get(username__iexact=username)
        return None
    except CustomUser.DoesNotExist:
        return None


def _normalize_text_list(value):
    if not value:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        parts = value.replace('\r', '\n').split('\n')
        normalized = []
        for part in parts:
            for subpart in part.split(','):
                cleaned = subpart.strip()
                if cleaned:
                    normalized.append(cleaned)
        return normalized
    return [str(value).strip()]


def _html_paragraphs(*parts):
    blocks = []
    for part in parts:
        if not part:
            continue
        text = str(part).strip()
        if not text:
            continue
        text = text.replace('\r\n', '\n').replace('\r', '\n')
        for paragraph in [item.strip() for item in text.split('\n\n') if item.strip()]:
            blocks.append(f"<p>{escape(paragraph)}</p>")
    return ''.join(blocks)


def _html_list(items, ordered=False):
    clean_items = [escape(str(item).strip()) for item in items if str(item).strip()]
    if not clean_items:
        return ''
    tag = 'ol' if ordered else 'ul'
    return f"<{tag}>" + ''.join(f"<li>{item}</li>" for item in clean_items) + f"</{tag}>"


def _infer_course_track(course):
    text = f"{course.title} {course.topic} {course.role}".lower()
    tracks = [
        {
            'name': 'frontend',
            'keywords': ['frontend', 'react', 'angular', 'vue', 'javascript', 'css', 'html', 'next.js', 'web'],
            'focus_terms': ['component architecture', 'state handling', 'rendering performance', 'accessibility'],
            'project_context': 'shipping user-facing web features',
            'interview_angle': 'UI trade-offs, state management, and browser behavior',
        },
        {
            'name': 'backend',
            'keywords': ['backend', 'api', 'django', 'flask', 'fastapi', 'spring', 'node.js', 'microservices'],
            'focus_terms': ['API contracts', 'data flow', 'error handling', 'service reliability'],
            'project_context': 'building robust service endpoints',
            'interview_angle': 'scalability, consistency, and system reliability',
        },
        {
            'name': 'data_science',
            'keywords': ['data science', 'pandas', 'statistics', 'sql', 'analysis', 'bi', 'time series'],
            'focus_terms': ['data quality', 'feature interpretation', 'statistical validity', 'business impact'],
            'project_context': 'turning data into decisions',
            'interview_angle': 'analysis rigor, metrics, and stakeholder communication',
        },
        {
            'name': 'ai_ml',
            'keywords': ['ai', 'ml', 'machine learning', 'deep learning', 'nlp', 'vision', 'tensorflow', 'pytorch'],
            'focus_terms': ['model behavior', 'training strategy', 'evaluation metrics', 'deployment risk'],
            'project_context': 'designing and delivering ML systems',
            'interview_angle': 'model selection, overfitting control, and production readiness',
        },
        {
            'name': 'cloud',
            'keywords': ['cloud', 'aws', 'azure', 'gcp', 'serverless', 'kubernetes', 'multi-cloud'],
            'focus_terms': ['service selection', 'resiliency', 'security boundaries', 'cost optimization'],
            'project_context': 'operating workloads on cloud platforms',
            'interview_angle': 'architecture, reliability, and cost-performance balance',
        },
        {
            'name': 'devops',
            'keywords': ['devops', 'docker', 'ci/cd', 'linux', 'sre', 'monitoring', 'infrastructure'],
            'focus_terms': ['automation workflow', 'release safety', 'observability', 'incident recovery'],
            'project_context': 'accelerating safe delivery',
            'interview_angle': 'pipeline design, uptime, and operational excellence',
        },
        {
            'name': 'cybersecurity',
            'keywords': ['cybersecurity', 'security', 'penetration', 'cryptography', 'iam', 'compliance', 'malware'],
            'focus_terms': ['threat modeling', 'control design', 'detection strategy', 'response readiness'],
            'project_context': 'reducing security risk in systems',
            'interview_angle': 'defense depth, attack surfaces, and mitigation strategy',
        },
        {
            'name': 'hr',
            'keywords': ['hr', 'recruitment', 'employee', 'compensation', 'relations', 'performance'],
            'focus_terms': ['policy clarity', 'talent lifecycle', 'people analytics', 'organizational impact'],
            'project_context': 'building effective people processes',
            'interview_angle': 'fairness, business alignment, and measurable HR outcomes',
        },
        {
            'name': 'behavioral',
            'keywords': ['behavioral', 'communication', 'leadership', 'teamwork', 'presentation', 'negotiation'],
            'focus_terms': ['structured storytelling', 'situational judgment', 'collaboration habits', 'self-awareness'],
            'project_context': 'navigating team and interview situations',
            'interview_angle': 'STAR-style responses with evidence and reflection',
        },
        {
            'name': 'aptitude',
            'keywords': ['aptitude', 'reasoning', 'quantitative', 'verbal', 'critical', 'mental ability'],
            'focus_terms': ['pattern recognition', 'time-boxed solving', 'accuracy under pressure', 'elimination strategy'],
            'project_context': 'solving assessment-style problems quickly',
            'interview_angle': 'speed, method clarity, and error control',
        },
        {
            'name': 'management',
            'keywords': ['management', 'agile', 'scrum', 'product', 'project', 'strategy', 'risk', 'quality'],
            'focus_terms': ['prioritization', 'stakeholder alignment', 'execution governance', 'outcome tracking'],
            'project_context': 'planning and leading delivery',
            'interview_angle': 'decision frameworks, trade-offs, and leadership judgment',
        },
    ]

    for track in tracks:
        if any(keyword in text for keyword in track['keywords']):
            return track

    return {
        'name': 'general',
        'focus_terms': ['concept clarity', 'decision making', 'execution quality', 'interview communication'],
        'project_context': 'delivering practical outcomes',
        'interview_angle': 'clear explanation and relevant examples',
    }


def _build_generic_examples(course, lesson_title, key_topics, track):
    topics_text = ', '.join(key_topics[:3]) if key_topics else ', '.join(track['focus_terms'][:3])
    return [
        f"In course {course.id} ({course.title}), you would apply {lesson_title} while handling decisions around {topics_text}.",
        f"For a {course.role}, this lesson helps explain {lesson_title.lower()} with strong context from {track['project_context']}.",
        f"A practical scenario is mapping where {lesson_title.lower()} influences planning, execution, troubleshooting, and optimization in {course.topic} work.",
        f"In interviews, connect {lesson_title.lower()} to {track['interview_angle']} and discuss trade-offs, benefits, and common mistakes.",
    ]


def _build_generic_practice(course, lesson_title, key_topics, track):
    focus_area = ', '.join(key_topics[:4]) if key_topics else ', '.join(track['focus_terms'][:4])
    return ''.join([
        '<h4>What to do after reading</h4>',
        '<ol>',
        f'<li>Write a short summary of {escape(lesson_title)} and explain how it supports course {course.id}: {escape(course.title)}.</li>',
        f'<li>Create one real-world example from {escape(track["project_context"])} and describe step-by-step application.</li>',
        f'<li>Prepare a two-minute explanation as if you were teaching a junior learner or answering an interview question about {escape(lesson_title)}.</li>',
        f'<li>List three mistakes someone might make when working with {escape(focus_area)} and explain how to avoid them.</li>',
        '</ol>',
        '<h4>Reflection prompts</h4>',
        '<ul>',
        f'<li>Why is this lesson important for {escape(course.role)} level work?</li>',
        '<li>Which part felt easiest to understand and which part needs revision?</li>',
        '<li>How would you apply the theory in a project, case study, or interview setting?</li>',
        '</ul>',
    ])


def _build_code_snippet(course, lesson_title, key_topics, track):
    combined = f"{course.title} {course.topic} {lesson_title} {' '.join(key_topics)}".lower()
    track_name = track['name']

    if track_name == 'management':
        return """decision_log = [
    {"option": "scope reduction", "impact": "faster delivery", "risk": "feature gap"},
    {"option": "parallel teams", "impact": "higher throughput", "risk": "coordination cost"},
]

for row in decision_log:
    print(f"Option={row['option']} | Impact={row['impact']} | Risk={row['risk']}")"""

    if track_name in ['cybersecurity', 'cloud', 'devops']:
        return """service, risk, mitigation = 'auth-api', 'credential leakage', 'short-lived secrets + rotation'
print(f'Service: {service}')
print(f'Risk: {risk}')
print(f'Mitigation: {mitigation}')"""

    if track_name == 'ai_ml':
        return """y_true = [1, 0, 1, 1, 0]
y_pred = [1, 1, 1, 0, 0]

correct = sum(1 for a, b in zip(y_true, y_pred) if a == b)
accuracy = correct / len(y_true)
print(f'Accuracy: {accuracy:.2f}')"""

    if track_name in ['behavioral', 'hr']:
        return """star_answer = {
    "situation": "A deadline slipped because requirements changed",
    "task": "Realign priorities and regain stakeholder trust",
    "action": "Set a revised plan, clarified owners, and communicated daily updates",
    "result": "Delivered in the next sprint with improved team confidence",
}
print(star_answer)"""

    if track_name == 'aptitude':
        return """def solve_rate_problem(work_done, hours):
    return work_done / hours

rate = solve_rate_problem(120, 3)
print(f'Rate per hour: {rate}')"""

    if any(keyword in combined for keyword in ['react', 'javascript', 'frontend', 'web']):
        return """function summarizeLesson(topic, examples) {
  return {
    topic,
    keyIdea: `Apply ${topic} step by step`,
    examples,
  };
}

const lesson = summarizeLesson('Component state', [
  'Track user input',
  'Render dynamic UI',
  'Update values after an API call',
]);

console.log(lesson);"""

    if any(keyword in combined for keyword in ['python', 'django', 'data', 'algorithm', 'array', 'tree', 'graph']):
        return """def explain_concept(name, use_cases):
    print(f\"Concept: {name}\")
    for index, use_case in enumerate(use_cases, start=1):
        print(f\"{index}. {use_case}\")


explain_concept(
    'Lesson application',
    [
        'Use it in an interview explanation',
        'Apply it in a coding problem',
        'Connect it to real project work',
    ],
)"""

    if any(keyword in combined for keyword in ['sql', 'database', 'normalization']):
        return """SELECT lesson_topic, COUNT(*) AS times_used
FROM learning_examples
WHERE lesson_topic = 'Normalization'
GROUP BY lesson_topic;"""

    return ''


def _build_generated_lesson_title(course, lesson_number):
    title_patterns = [
        'Foundations of {topic}',
        'Core Terminology in {topic}',
        'Principles Behind {course}',
        'How {topic} Works in Practice',
        'Planning and Execution with {topic}',
        'Real-World Applications of {topic}',
        'Decision Making in {course}',
        'Problem Solving with {topic}',
        'Best Practices for {topic}',
        'Common Mistakes in {topic}',
        'Strategic Thinking for {course}',
        'Case Study Review: {course}',
        'Frameworks and Models in {topic}',
        'Trade-Offs and Constraints in {topic}',
        'Communication and Collaboration in {course}',
        'Advanced Scenarios in {topic}',
        'Optimization Techniques for {topic}',
        'Interview Discussion for {topic}',
        'Practical Execution in {course}',
        'Review and Synthesis of {topic}',
    ]
    pattern = title_patterns[(lesson_number - 1) % len(title_patterns)]
    return pattern.format(topic=course.topic, course=course.title)


def _build_generated_concept_defaults(course, lesson_number, lesson_title):
    track = _infer_course_track(course)
    examples = [
        f"A learner in {course.title} uses {lesson_title.lower()} to strengthen {track['focus_terms'][0]} and {track['focus_terms'][1]}.",
        f"A {course.role} can apply this lesson while {track['project_context']} and improving outcomes in {course.topic}.",
        f"In an interview setting, this lesson supports stronger answers because it links a clear explanation to a real case or project scenario.",
    ]
    prerequisites = [
        f"Basic awareness of {course.topic}",
        f"The course overview for {course.title}",
        'Willingness to summarize theory in your own words',
    ]
    related_concepts = [
        course.topic,
        f"Applied {course.topic}",
        f"Decision making in {course.role}",
    ]

    return {
        'description': f"This lesson introduces {lesson_title} in the context of {course.title}.",
        'detailed_explanation': (
            f"{lesson_title} is an essential part of {course.title}. In this lesson, the learner should understand the meaning of the concept, why it matters in {course.topic}, "
            f"and how it supports stronger execution, explanation, and decision making for a {course.role}. "
            f"The theory should be studied carefully, then connected to real examples, trade-offs, and practical situations in {track['project_context']} so the learner can retain and apply the material with confidence."
        ),
        'topic': course.topic,
        'difficulty': course.difficulty,
        'real_world_examples': examples,
        'prerequisites': prerequisites,
        'related_concepts': related_concepts,
        'importance_score': 8,
        'code_example': _build_code_snippet(course, lesson_title, [course.topic, course.role], track),
    }


def _ensure_course_material_coverage(course):
    existing_count = CourseMaterial.objects.filter(course=course).count()
    target_count = max(existing_count, course.lesson_count or existing_count)
    if existing_count >= target_count:
        return

    domain_name = course.domain.name if course.domain else course.topic
    for lesson_number in range(existing_count + 1, target_count + 1):
        lesson_title = _build_generated_lesson_title(course, lesson_number)
        concept, _ = TheoryConcept.objects.get_or_create(
            title=f"{course.title} - Lesson {lesson_number}: {lesson_title}",
            domain=domain_name,
            defaults=_build_generated_concept_defaults(course, lesson_number, lesson_title),
        )
        CourseMaterial.objects.get_or_create(
            course=course,
            material_type='concept',
            concept=concept,
            defaults={'order': lesson_number},
        )


def _build_video_lesson_body(course, video):
    track = _infer_course_track(course)
    key_topics = _normalize_text_list(video.key_topics)
    learning_goals = [
        f"Understand the core idea behind {video.title}",
        f"Explain how {video.title.lower()} supports progress in {course.title}",
        f"Relate the lesson to {course.role} preparation and practical problem solving",
    ]

    content = ''.join([
        '<h3>Lesson Overview</h3>',
        _html_paragraphs(
            f"This lesson is part of course {course.id}: {course.title}, which focuses on {course.topic}. The goal of this section is to help you build a strong theoretical understanding of {video.title} before you move on to practice or assessment.",
            video.description,
            f"As you study this lesson, focus on the meaning of the concepts, why they matter, and how they are used in realistic tasks connected to {course.role} expectations and {track['project_context']}.",
        ),
        '<h3>Learning Goals</h3>',
        _html_list(learning_goals),
        '<h3>Key Topics You Should Notice</h3>',
        _html_list(key_topics or [course.topic, video.title, f"Practical application in {course.title}"]),
        '<h3>How This Connects To The Course</h3>',
        _html_paragraphs(
            f"{course.title} is not only about finishing lessons; it is about building usable knowledge. This lesson contributes to that goal by showing how {video.title.lower()} fits into broader interview preparation, project thinking, and role-based problem solving.",
            f"When you revise this lesson, ask yourself how the ideas would appear in a whiteboard explanation, a project discussion, a debugging session, or a system walkthrough related to {course.topic}. Keep {track['interview_angle']} in mind while building your explanation."
        ),
        '<h3>How To Read This Lesson Effectively</h3>',
        _html_list([
            'Start by identifying the main problem the lesson is trying to solve.',
            'Note the terminology and definitions that should become part of your active vocabulary.',
            'Pause after each major idea and restate it in your own words.',
            'Relate the explanation to a project, case study, or interview question you have seen before.',
        ]),
    ])

    examples = ''.join([
        '<h3>Guided Examples</h3>',
        _html_list(_build_generic_examples(course, video.title, key_topics, track), ordered=True),
        '<h3>What A Strong Answer Sounds Like</h3>',
        _html_paragraphs(
            f"A strong learner can explain {video.title.lower()} by defining it clearly, describing when to use it, giving a concrete example, and pointing out at least one trade-off or limitation.",
            f"If you are asked about this topic in an interview, connect the explanation back to {course.title} and show that you understand both theory and application."
        ),
    ])

    practice_task = _build_generic_practice(course, video.title, key_topics, track)
    code_snippet = _build_code_snippet(course, video.title, key_topics, track)

    return content, examples, code_snippet, practice_task, video.duration_minutes or 5


def _build_concept_lesson_body(course, concept):
    track = _infer_course_track(course)
    real_world_examples = _normalize_text_list(concept.real_world_examples)
    prerequisites = _normalize_text_list(concept.prerequisites)
    related_concepts = _normalize_text_list(concept.related_concepts)
    content = ''.join([
        '<h3>Theory Explanation</h3>',
        _html_paragraphs(
            f"This lesson belongs to course {course.id}: {course.title} and focuses on the concept {concept.title}. It is designed to help you build a complete understanding of the theory before moving into application or assessment.",
            concept.description,
            concept.detailed_explanation,
            f"You should finish this lesson being able to explain {concept.title} in simple language, describe why it matters in {course.topic}, and discuss where it is useful in practical work for a {course.role} role.",
        ),
        '<h3>Why This Concept Matters</h3>',
        _html_paragraphs(
            f"In the context of {course.title}, this concept helps you reason more clearly about decisions, patterns, and outcomes related to {course.topic}.",
            f"Understanding {concept.title} also improves your ability to communicate structured reasoning during interviews, project planning, collaboration, and execution."
        ),
        '<h3>Prerequisites And Supporting Ideas</h3>',
        _html_list(prerequisites or [f"Basic familiarity with {course.topic}", 'Comfort reading examples carefully', 'Ability to compare approaches and trade-offs']),
        '<h3>Related Concepts To Review Next</h3>',
        _html_list(related_concepts or [course.topic, f"Applications of {concept.title}", 'Interview-style explanation and comparison']),
    ])

    examples = ''.join([
        '<h3>Real-World And Interview Examples</h3>',
        _html_list(real_world_examples or _build_generic_examples(course, concept.title, [concept.topic, concept.domain], track), ordered=True),
        '<h3>Example Discussion</h3>',
        _html_paragraphs(
            f"When discussing {concept.title}, do not stop at the definition. Show how it appears in a practical situation, what outcome it improves, and what would happen if it were ignored or applied incorrectly.",
            f"For {course.title}, one strong learning technique is to compare two situations: one where {concept.title.lower()} is applied correctly and one where the team or system misses the principle entirely."
        ),
    ])

    practice_task = ''.join([
        _build_generic_practice(course, concept.title, [concept.topic, concept.domain], track),
        '<h4>Deep-thinking extension</h4>',
        '<ul>',
        f'<li>Compare {escape(concept.title)} with another related concept and explain the difference in purpose and outcome.</li>',
        f'<li>Create one interview answer and one project-based answer that both demonstrate your understanding of {escape(concept.title)}.</li>',
        '</ul>',
    ])

    code_snippet = concept.code_example or _build_code_snippet(course, concept.title, [concept.topic, concept.domain], track)
    return content, examples, code_snippet, practice_task, 8


def _material_to_lesson_payload(course, material, order_index, is_completed, is_locked):
    """Map course material records to lesson payload expected by frontend."""
    if material.material_type == 'video' and material.video:
        video = material.video
        title = video.title
        content, examples, code_snippet, practice_task, duration_minutes = _build_video_lesson_body(course, video)
    elif material.material_type == 'concept' and material.concept:
        concept = material.concept
        title = concept.title
        content, examples, code_snippet, practice_task, duration_minutes = _build_concept_lesson_body(course, concept)
    else:
        title = f"Lesson {order_index}"
        content = _html_paragraphs(
            f"This lesson is part of {course.title}. Review the course description, identify the main objective of the lesson, and connect it to {course.topic}.",
            course.description,
        )
        track = _infer_course_track(course)
        examples = _html_list(_build_generic_examples(course, title, [course.topic], track), ordered=True)
        code_snippet = _build_code_snippet(course, title, [course.topic], track)
        practice_task = _build_generic_practice(course, title, [course.topic], track)
        duration_minutes = 5

    return {
        'id': material.id,
        'title': title,
        'content': content,
        'examples': examples,
        'code_snippet': code_snippet,
        'practice_task': practice_task,
        'order_index': order_index,
        'duration_minutes': duration_minutes,
        'is_completed': is_completed,
        'is_locked': is_locked,
        'created_at': timezone.now().isoformat(),
    }


@csrf_exempt
@require_http_methods(["GET"])
def get_course_lessons(request, course_id):
    """
    GET /api/courses/{course_id}/lessons
    Get all lessons for a specific course with completion status
    """
    try:
        # Get user from query params
        username = request.GET.get('username')
        if not username:
            return JsonResponse({
                'success': False,
                'error': 'Username is required'
            }, status=400)
        
        user = get_user_by_identifier(username=username)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)
        
        # Get course
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'Course not found'
            }, status=404)
        
        # Get or create enrollment
        enrollment, created = CourseEnrollment.objects.get_or_create(
            user=user,
            course=course,
            defaults={'status': 'enrolled'}
        )

        _ensure_course_material_coverage(course)
        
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
            ).select_related('material')
        }

        # Build lesson list with lock/unlock status
        lesson_list = []
        previous_completed = True  # First lesson is always unlocked

        for index, material in enumerate(materials, start=1):
            progress = progress_map.get(material.id)
            is_completed = progress.is_completed if progress else False
            is_unlocked = previous_completed or is_completed or index == 1

            lesson_data = _material_to_lesson_payload(
                course=course,
                material=material,
                order_index=index,
                is_completed=is_completed,
                is_locked=not is_unlocked,
            )
            lesson_list.append(lesson_data)

            # Update for next iteration
            previous_completed = bool(is_completed)
        
        return JsonResponse({
            'success': True,
            'course': {
                'id': course.id,
                'title': course.title,
                'description': course.description,
                'lesson_count': len(materials),
            },
            'enrollment': {
                'status': enrollment.status,
                'progress_percent': enrollment.progress_percent,
            },
            'lessons': lesson_list
        })
    
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def complete_lesson(request, lesson_id):
    """
    POST /api/lessons/{lesson_id}/complete
    Mark a lesson as complete and update progress
    """
    try:
        data = json.loads(request.body)
        username = data.get('username')
        time_spent = data.get('time_spent_seconds', 300)
        
        if not username:
            return JsonResponse({
                'success': False,
                'error': 'Username is required'
            }, status=400)
        
        user = get_user_by_identifier(username=username)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)
        
        # Get material by lesson id
        try:
            material = CourseMaterial.objects.select_related('course').get(id=lesson_id)
        except CourseMaterial.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'Lesson not found'
            }, status=404)
        
        # Get enrollment
        try:
            enrollment = CourseEnrollment.objects.get(
                user=user,
                course=material.course
            )
        except CourseEnrollment.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'User not enrolled in this course'
            }, status=400)

        progress, _ = CourseLessonProgress.objects.get_or_create(
            enrollment=enrollment,
            material=material,
        )

        if progress.is_completed:
            return JsonResponse({
                'success': False,
                'message': 'Lesson already completed'
            }, status=400)

        progress.is_completed = True
        progress.completed_at = timezone.now()
        progress.time_spent_seconds = (progress.time_spent_seconds or 0) + int(time_spent or 0)
        progress.video_progress_percent = 100
        progress.save()

        # Update enrollment progress
        total_lessons = CourseMaterial.objects.filter(course=material.course).count()
        completed_lessons = CourseLessonProgress.objects.filter(
            enrollment=enrollment,
            material__course=material.course,
            is_completed=True,
        ).count()

        enrollment.progress_percent = int((completed_lessons / total_lessons) * 100) if total_lessons > 0 else 0
        if material.material_type == 'video' and material.video:
            enrollment.last_lesson = material.video.title
        elif material.material_type == 'concept' and material.concept:
            enrollment.last_lesson = material.concept.title
        else:
            enrollment.last_lesson = f'Lesson {lesson_id}'

        # Update status
        if enrollment.progress_percent >= 100:
            enrollment.status = 'completed'
            enrollment.completed_at = timezone.now()
        elif enrollment.progress_percent > 0:
            enrollment.status = 'in_progress'

        enrollment.save()

        # Get next lesson info
        next_material = (
            CourseMaterial.objects.filter(course=material.course, order__gt=material.order)
            .select_related('video', 'concept')
            .order_by('order', 'id')
            .first()
        )

        next_lesson_payload = None
        if next_material:
            if next_material.material_type == 'video' and next_material.video:
                next_title = next_material.video.title
            elif next_material.material_type == 'concept' and next_material.concept:
                next_title = next_material.concept.title
            else:
                next_title = f'Lesson {next_material.id}'
            next_lesson_payload = {
                'id': next_material.id,
                'title': next_title,
                'order_index': next_material.order,
            }
        
        return JsonResponse({
            'success': True,
            'message': 'Lesson completed successfully',
            'progress_percent': enrollment.progress_percent,
            'status': enrollment.status,
            'next_lesson': next_lesson_payload
        })
    
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_lesson_resources(request, lesson_id):
    """
    GET /api/lessons/{lesson_id}/resources
    Get all external learning resources for a lesson
    """
    try:
        # Get material by lesson id
        try:
            material = CourseMaterial.objects.select_related('video', 'concept').get(id=lesson_id)
        except CourseMaterial.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'Lesson not found'
            }, status=404)

        resource_list = []
        if material.material_type == 'video' and material.video:
            resource_list.append({
                'id': f"video-{material.video.id}",
                'title': material.video.title,
                'url': material.video.video_url,
                'resource_type': 'video',
                'description': material.video.description,
            })

        if material.material_type == 'concept' and material.concept:
            concept = material.concept
            if concept.visual_diagram_url:
                resource_list.append({
                    'id': f"diagram-{concept.id}",
                    'title': f"{concept.title} Diagram",
                    'url': concept.visual_diagram_url,
                    'resource_type': 'diagram',
                    'description': 'Visual explanation diagram',
                })

        # Add a generic documentation search link to always provide one useful resource
        topic_query = ''
        if material.material_type == 'video' and material.video:
            topic_query = material.video.title
        elif material.material_type == 'concept' and material.concept:
            topic_query = material.concept.title

        if topic_query:
            resource_list.append({
                'id': f"search-{lesson_id}",
                'title': f"Read more about {topic_query}",
                'url': f"https://www.google.com/search?q={topic_query.replace(' ', '+')}+tutorial",
                'resource_type': 'docs',
                'description': 'External reference material',
            })
        
        return JsonResponse({
            'success': True,
            'lesson': {
                'id': material.id,
                'title': topic_query or f'Lesson {material.id}',
            },
            'resources': resource_list
        })
    
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_enrollment_progress(request, course_id):
    """
    GET /api/enrollments/{course_id}/progress
    Get enrollment progress and lesson completion status for a course
    """
    try:
        # Get user from query params
        username = request.GET.get('username')
        if not username:
            return JsonResponse({
                'success': False,
                'error': 'Username is required'
            }, status=400)
        
        user = get_user_by_identifier(username=username)
        if not user:
            return JsonResponse({
                'success': False,
                'error': 'User not found'
            }, status=404)
        
        # Get course
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'Course not found'
            }, status=404)
        
        # Get enrollment
        try:
            enrollment = CourseEnrollment.objects.get(
                user=user,
                course=course
            )
        except CourseEnrollment.DoesNotExist:
            return JsonResponse({
                'success': False,
                'error': 'User not enrolled in this course',
                'is_enrolled': False
            }, status=404)
        
        materials = list(
            CourseMaterial.objects.filter(course=course)
            .select_related('video', 'concept')
            .order_by('order', 'id')
        )
        completed_material_ids = set(
            CourseLessonProgress.objects.filter(
                enrollment=enrollment,
                material__course=course,
                is_completed=True,
            ).values_list('material_id', flat=True)
        )

        lesson_progress = []
        for index, material in enumerate(materials, start=1):
            is_completed = material.id in completed_material_ids
            if material.material_type == 'video' and material.video:
                title = material.video.title
            elif material.material_type == 'concept' and material.concept:
                title = material.concept.title
            else:
                title = f'Lesson {index}'

            lesson_progress.append({
                'lesson_id': material.id,
                'title': title,
                'order_index': index,
                'is_completed': is_completed,
            })
        
        return JsonResponse({
            'success': True,
            'is_enrolled': True,
            'enrollment': {
                'status': enrollment.status,
                'progress_percent': enrollment.progress_percent,
                'last_lesson': enrollment.last_lesson,
                'started_at': enrollment.started_at.isoformat(),
                'updated_at': enrollment.updated_at.isoformat(),
                'completed_at': enrollment.completed_at.isoformat() if enrollment.completed_at else None,
            },
            'lessons': lesson_progress,
            'total_lessons': len(materials),
            'completed_lessons': len(completed_material_ids),
        })
    
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)
