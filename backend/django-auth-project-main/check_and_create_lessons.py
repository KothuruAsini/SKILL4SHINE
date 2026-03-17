#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'auth_project.settings')
django.setup()

from auth_app.models import Course, Lesson

# Get the course
try:
    course = Course.objects.get(id=116)
    print(f"Course found: {course.title}")
    
    # Check lessons
    lessons = Lesson.objects.filter(course=course).order_by('order_index')
    print(f"Existing lessons: {lessons.count()}")
    
    if lessons.count() == 0:
        print("No lessons found. Creating sample lessons...")
        
        lessons_data = [
            {
                'title': 'Introduction to Quality Management',
                'content': '''Quality Management is a systematic approach to ensuring that products and services meet customer expectations and comply with relevant standards.

Key Concepts:
1. Quality Planning: Define quality standards and objectives
2. Quality Assurance: Ensure processes are capable of meeting quality objectives
3. Quality Control: Monitor and measure outcomes against standards
4. Quality Improvement: Continuously improve processes and systems''',
                'examples': 'Real-world Examples: Toyota Production System, ISO 9001 certification, Software testing protocols',
                'code_snippet': 'class QualityMetrics:\n    def __init__(self):\n        self.total_products = 0\n        self.defects = 0',
                'practice_task': 'Create a Quality Control Checklist for a product of your choice with 10-15 checkpoints.',
                'order_index': 1,
                'duration_minutes': 5
            },
            {
                'title': 'Six Sigma Methodology',
                'content': 'Six Sigma is a data-driven methodology for eliminating defects and reducing variation in processes. DMAIC Framework: Define, Measure, Analyze, Improve, Control.',
                'examples': 'Motorola, General Electric, Amazon, healthcare systems',
                'code_snippet': 'def calculate_cpk(upper_spec, lower_spec, mean, std_dev):\n    cpu = (upper_spec - mean) / (3 * std_dev)\n    cpl = (mean - lower_spec) / (3 * std_dev)',
                'practice_task': 'Define a Six Sigma project for reducing errors in a process. Calculate current DPMO.',
                'order_index': 2,
                'duration_minutes': 5
            },
            {
                'title': 'Quality Assurance vs Quality Control',
                'content': 'QA is proactive and process-oriented, preventing defects. QC is reactive and product-oriented, detecting defects.',
                'examples': 'QA: Code review, testing framework. QC: Unit testing, bug tracking.',
                'code_snippet': 'def log_qa_activity(activity_type, description):\n    return {"type": activity_type, "description": description}',
                'practice_task': 'Design a QA/QC framework for your chosen industry.',
                'order_index': 3,
                'duration_minutes': 5
            },
            {
                'title': 'Continuous Improvement (Kaizen)',
                'content': 'Kaizen is a Japanese philosophy of continuous improvement. PDCA Cycle: Plan, Do, Check, Act.',
                'examples': 'Toyota daily huddles, Amazon A/B testing, manufacturing 5S',
                'code_snippet': 'class KaizenTracker:\n    def __init__(self):\n        self.improvements = []\n    def add_improvement(self, title, before, after):\n        improvement_percent = ((before - after) / before) * 100',
                'practice_task': 'Apply PDCA cycle to improve a process you are familiar with.',
                'order_index': 4,
                'duration_minutes': 5
            },
            {
                'title': 'Quality Standards and Certifications',
                'content': 'ISO 9001 is the most widely adopted quality standard. Other standards: ISO 13485 (Medical), AS9100 (Aerospace), ISO/TS 16949 (Automotive).',
                'examples': 'Manufacturing companies seeking ISO 9001, Software companies seeking CMMI, Food industry HACCP',
                'code_snippet': 'class ISO9001Tracker:\n    def __init__(self):\n        self.clauses = {"4": "Context", "5": "Leadership"}\n    def set_compliance_status(self, clause, status):',
                'practice_task': 'Create a 12-month ISO 9001 implementation roadmap.',
                'order_index': 5,
                'duration_minutes': 5
            }
        ]
        
        for lesson_data in lessons_data:
            Lesson.objects.create(course=course, **lesson_data)
            print(f"✓ Created: Lesson {lesson_data['order_index']} - {lesson_data['title']}")
        
        print(f"\n✅ Successfully created {len(lessons_data)} lessons")
    else:
        for lesson in lessons:
            print(f"  {lesson.order_index}. {lesson.title}")
            
except Course.DoesNotExist:
    print("Course 116 not found!")
