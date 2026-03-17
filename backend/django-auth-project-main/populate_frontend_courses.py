#!/usr/bin/env python3
"""
Populate EXACTLY 15 Frontend courses from user data + trigger quiz generation
Run: python manage.py runscript populate_frontend_courses
"""

import django
import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'auth_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from auth_app.models import Course, CourseDomain, Quiz
from auth_app.quiz_api_views import QUIZ_QUESTION_POOL_SIZE

User = get_user_model()

# EXACT USER-PROVIDED FRONTEND COURSES (15 total)
FRONTEND_COURSES = [
    {'title': 'HTML5 Complete Guide', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Learn HTML structure, semantic elements, forms and multimedia.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'frontend'},
    {'title': 'CSS3 Modern Design', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Master CSS layouts, animations, flexbox and grid.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.7, 'domain_slug': 'frontend'},
    {'title': 'JavaScript Fundamentals', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Understand variables, functions, objects and DOM manipulation.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.9, 'domain_slug': 'frontend'},
    {'title': 'React.js Development', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Build dynamic user interfaces using React components and hooks.', 'duration_hours': 20, 'lesson_count': 35, 'rating': 4.9, 'domain_slug': 'frontend'},
    {'title': 'Vue.js Essentials', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Create reactive interfaces using Vue framework.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7, 'domain_slug': 'frontend'},
    {'title': 'Angular Framework', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Build enterprise applications using Angular and TypeScript.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.6, 'domain_slug': 'frontend'},
    {'title': 'TypeScript for Developers', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Write type-safe JavaScript applications using TypeScript.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'frontend'},
    {'title': 'Next.js Development', 'role': 'Full Stack Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Develop SEO optimized React applications using Next.js.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8, 'domain_slug': 'frontend'},
    {'title': 'Tailwind CSS', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Build modern UI quickly with Tailwind utility classes.', 'duration_hours': 10, 'lesson_count': 18, 'rating': 4.9, 'domain_slug': 'frontend'},
    {'title': 'SASS & SCSS', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Write maintainable CSS using variables and mixins.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5, 'domain_slug': 'frontend'},
    {'title': 'Responsive Web Design', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Create mobile-first responsive websites.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'frontend'},
    {'title': 'Web Accessibility', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Build accessible websites following WCAG guidelines.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'frontend'},
    {'title': 'Progressive Web Apps', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Create installable web apps using service workers.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.7, 'domain_slug': 'frontend'},
    {'title': 'Frontend Performance', 'role': 'Senior Frontend Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Optimize web apps using performance techniques.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'frontend'},
    {'title': 'Web Animation', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Create animations using CSS and JavaScript.', 'duration_hours': 10, 'lesson_count': 18, 'rating': 4.6, 'domain_slug': 'frontend'}
]

def main():
    """Populate exactly 15 Frontend courses + auto-generate quizzes"""
    # Get/create Frontend domain
    frontend_domain, created = CourseDomain.objects.get_or_create(
        slug='frontend',
        defaults={
            'name': 'Frontend Development',
            'description': 'Modern web development with HTML, CSS, JavaScript & frameworks',
            'icon': 'fa-code',
            'color': '#ec4899'
        }
    )
    
    created_count = 0
    for course_data in FRONTEND_COURSES:
        course, created = Course.objects.update_or_create(
            title=course_data['title'],
            defaults={
                **course_data,
                'domain': frontend_domain,
                'concept_count': course_data['lesson_count'] // 2  # Estimate
            }
        )
        if created:
            created_count += 1
            print(f"✅ Created: {course.title} (ID: {course.id})")
        
        # Trigger quiz generation (20 questions exactly from frontend_quiz_questions.py)
        from auth_app.quiz_api_views import _get_or_create_course_quiz
        quiz = _get_or_create_course_quiz(course.id)
        print(f"   📝 Quiz generated: {quiz.title} ({quiz.questions.count()} questions)")
    
    print(f"\n🎉 SUCCESS: Created/Updated {created_count} Frontend courses!")
    print("All courses now have domain_slug='frontend'")
    print("Click 'Take Assessment' → Shows exact course questions!")
    
    print("\n🚀 Test: http://localhost:8000/api/quizzes/course/{COURSE_ID}/")

if __name__ == "__main__":
    main()

