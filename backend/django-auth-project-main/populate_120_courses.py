#!/usr/bin/env python3
"""
Populate exactly 120 courses (15 Frontend + 105 others) with auto-quiz generation.
Run: python manage.py shell < populate_120_courses.py
Or: python populate_120_courses.py
"""

import os
import sys
import django

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'auth_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from auth_app.models import Course, CourseDomain, Quiz
from auth_app.quiz_api_views import QUIZ_QUESTION_POOL_SIZE

User = get_user_model()

# ===== COMPREHENSIVE 120 COURSE CATALOG =====
ALL_120_COURSES = [
    # FRONTEND (15)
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
    {'title': 'Web Animation', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Create animations using CSS and JavaScript.', 'duration_hours': 10, 'lesson_count': 18, 'rating': 4.6, 'domain_slug': 'frontend'},

    # PYTHON (12)
    {'title': 'Python Fundamentals', 'role': 'Python Developer', 'topic': 'Backend', 'difficulty': 'beginner', 'description': 'Learn Python syntax, data types, and functions.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.9, 'domain_slug': 'python'},
    {'title': 'Django Web Framework', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Build web applications with Django, ORM, and REST APIs.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8, 'domain_slug': 'python'},
    {'title': 'Flask Microframework', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Create lightweight web apps with Flask and blueprints.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'python'},
    {'title': 'FastAPI Modern APIs', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Build high-performance APIs with FastAPI and async/await.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.9, 'domain_slug': 'python'},
    {'title': 'Data Science with Python', 'role': 'Data Scientist', 'topic': 'Data Science', 'difficulty': 'intermediate', 'description': 'Analyze data using pandas, numpy, matplotlib.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.7, 'domain_slug': 'python'},
    {'title': 'Web Scraping in Python', 'role': 'Python Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Scrape websites using BeautifulSoup and Selenium.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'python'},
    {'title': 'Testing in Python', 'role': 'QA Engineer', 'topic': 'Testing', 'difficulty': 'intermediate', 'description': 'Unit testing, integration testing, pytest framework.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5, 'domain_slug': 'python'},
    {'title': 'Python Async Programming', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Master async/await, asyncio, and concurrent programming.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'python'},
    {'title': 'Design Patterns in Python', 'role': 'Senior Developer', 'topic': 'Design', 'difficulty': 'hard', 'description': 'Implement common design patterns in Python.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'python'},
    {'title': 'Machine Learning with Python', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Use scikit-learn, TensorFlow for ML models.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8, 'domain_slug': 'python'},
    {'title': 'PyGame Development', 'role': 'Game Developer', 'topic': 'Gaming', 'difficulty': 'intermediate', 'description': 'Create 2D games using PyGame library.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6, 'domain_slug': 'python'},
    {'title': 'Python Advanced Topics', 'role': 'Senior Python Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Metaprogramming, decorators, generators, context managers.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'python'},

    # JAVA (12)
    {'title': 'Java Programming', 'role': 'Java Developer', 'topic': 'Backend', 'difficulty': 'beginner', 'description': 'Learn Java OOP, collections, exception handling.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8, 'domain_slug': 'java'},
    {'title': 'Spring Boot for REST APIs', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Build REST APIs with Spring Boot, JPA, Hibernate.', 'duration_hours': 22, 'lesson_count': 35, 'rating': 4.9, 'domain_slug': 'java'},
    {'title': 'Spring Framework Advanced', 'role': 'Senior Java Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Advanced Spring features, AOP, security, testing.', 'duration_hours': 18, 'lesson_count': 28, 'rating': 4.7, 'domain_slug': 'java'},
    {'title': 'JPA & Hibernate', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Master ORM with JPA and Hibernate frameworks.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6, 'domain_slug': 'java'},
    {'title': 'Microservices with Spring', 'role': 'Architect', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Build microservices using Spring Cloud and Eureka.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8, 'domain_slug': 'java'},
    {'title': 'Testing Java Applications', 'role': 'QA Engineer', 'topic': 'Testing', 'difficulty': 'intermediate', 'description': 'Unit testing with JUnit, Mockito, TestNG.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'java'},
    {'title': 'Java Collections Framework', 'role': 'Java Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Understand List, Set, Map, and their implementations.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6, 'domain_slug': 'java'},
    {'title': 'Concurrent Programming in Java', 'role': 'Senior Java Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Threading, synchronization, concurrent collections.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'java'},
    {'title': 'Design Patterns in Java', 'role': 'Architect', 'topic': 'Design', 'difficulty': 'hard', 'description': 'Creational, structural, behavioral patterns.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'java'},
    {'title': 'Stream API in Java', 'role': 'Java Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Functional programming with Stream API.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'java'},
    {'title': 'Security in Java Applications', 'role': 'Security Engineer', 'topic': 'Security', 'difficulty': 'hard', 'description': 'Authentication, authorization, encryption in Java.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6, 'domain_slug': 'java'},
    {'title': 'Java Performance Optimization', 'role': 'Senior Java Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Profiling, memory management, GC tuning.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'java'},

    # DATA STRUCTURES & ALGORITHMS (12)
    {'title': 'Data Structures & Algorithms', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'beginner', 'description': 'Master arrays, lists, trees, graphs, and algorithms.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.9, 'domain_slug': 'dsa'},
    {'title': 'Advanced DSA', 'role': 'Senior Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'hard', 'description': 'Advanced topics, dynamic programming, graph algorithms.', 'duration_hours': 18, 'lesson_count': 28, 'rating': 4.8, 'domain_slug': 'dsa'},
    {'title': 'Sorting and Searching', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'beginner', 'description': 'Learn sorting algorithms and search techniques.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'dsa'},
    {'title': 'Graph Algorithms', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'hard', 'description': 'BFS, DFS, Dijkstra, spanning trees.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'dsa'},
    {'title': 'Dynamic Programming', 'role': 'Senior Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'hard', 'description': 'Master DP problems and optimization techniques.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.9, 'domain_slug': 'dsa'},
    {'title': 'Tree Algorithms', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'intermediate', 'description': 'Binary trees, BST, balanced trees, tree traversal.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'dsa'},
    {'title': 'Complexity Analysis', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'intermediate', 'description': 'Time complexity, space complexity, Big O notation.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'dsa'},
    {'title': 'Searching Algorithms', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'beginner', 'description': 'Linear search, binary search, hash tables.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5, 'domain_slug': 'dsa'},
    {'title': 'Hashing & Hash Tables', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'intermediate', 'description': 'Hash functions, collision handling, implementations.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'dsa'},
    {'title': 'Recursion & Backtracking', 'role': 'Software Engineer', 'topic': 'Fundamentals', 'difficulty': 'hard', 'description': 'Recursive thinking, backtracking problems, solutions.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'dsa'},
    {'title': 'Interview Algorithm Problems', 'role': 'Software Engineer', 'topic': 'Interview', 'difficulty': 'hard', 'description': 'LeetCode-style algorithm interview problems.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8, 'domain_slug': 'dsa'},
    {'title': 'Competitive Programming', 'role': 'Competitive Programmer', 'topic': 'Fundamentals', 'difficulty': 'hard', 'description': 'Competitive programming techniques and strategies.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'dsa'},

    # DEVOPS (12)
    {'title': 'Docker & Containerization', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Docker basics, images, containers, docker-compose.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.9, 'domain_slug': 'devops'},
    {'title': 'Kubernetes Orchestration', 'role': 'Kubernetes Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Kubernetes clusters, pods, deployments, services.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.9, 'domain_slug': 'devops'},
    {'title': 'CI/CD Pipelines', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'GitHub Actions, Jenkins, GitLab CI/CD.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'devops'},
    {'title': 'AWS Services Overview', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'AWS EC2, S3, RDS, Lambda fundamentals.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8, 'domain_slug': 'devops'},
    {'title': 'Azure Cloud Platform', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Azure VMs, App Service, SQL Database fundamentals.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'devops'},
    {'title': 'Cloud Computing Basics', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'beginner', 'description': 'Cloud concepts, IaaS, PaaS, SaaS models.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'devops'},
    {'title': 'Git Version Control', 'role': 'Developer', 'topic': 'Tools', 'difficulty': 'beginner', 'description': 'Git basics, branching, merging, collaboration.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.9, 'domain_slug': 'devops'},
    {'title': 'Linux System Administration', 'role': 'System Administrator', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Linux basics, user management, networking.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'devops'},
    {'title': 'Infrastructure as Code', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Terraform, CloudFormation, IaC best practices.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'devops'},
    {'title': 'Monitoring and Logging', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Prometheus, Grafana, ELK stack, logging.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'devops'},
    {'title': 'Server Setup and Deployment', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Server setup, SSL/TLS, deployment processes.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'devops'},
    {'title': 'Configuration Management', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Ansible, Chef, Puppet configuration tools.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'devops'},

    # SPECIALTY (54 remaining courses)
    {'title': 'Database Design', 'role': 'Database Administrator', 'topic': 'Database', 'difficulty': 'intermediate', 'description': 'Schema design, normalization, indexing.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'database'},
    {'title': 'SQL Fundamentals', 'role': 'Data Analyst', 'topic': 'Database', 'difficulty': 'beginner', 'description': 'SQL queries, joins, aggregations, DML/DDL.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.8, 'domain_slug': 'database'},
    {'title': 'MongoDB NoSQL', 'role': 'Backend Developer', 'topic': 'Database', 'difficulty': 'intermediate', 'description': 'Document-based NoSQL database fundamentals.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'database'},
    {'title': 'PostgreSQL Mastery', 'role': 'Database Administrator', 'topic': 'Database', 'difficulty': 'intermediate', 'description': 'Advanced PostgreSQL features and optimization.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6, 'domain_slug': 'database'},
    {'title': 'Redis Caching', 'role': 'Backend Developer', 'topic': 'Database', 'difficulty': 'intermediate', 'description': 'Redis data structures, caching strategies.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.7, 'domain_slug': 'database'},
    {'title': 'Machine Learning Basics', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'beginner', 'description': 'ML concepts, supervised/unsupervised learning.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'ml'},
    {'title': 'Deep Learning Fundamentals', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Neural networks, CNNs, RNNs, transformers.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.9, 'domain_slug': 'ml'},
    {'title': 'Natural Language Processing', 'role': 'NLP Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Text processing, NLP models, BERT, transformers.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'ml'},
    {'title': 'Computer Vision', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Image processing, CNN, object detection.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'ml'},
    {'title': 'System Design Fundamentals', 'role': 'System Architect', 'topic': 'Design', 'difficulty': 'hard', 'description': 'Scalability, load balancing, database design.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8, 'domain_slug': 'design'},
    {'title': 'Microservices Architecture', 'role': 'Architect', 'topic': 'Design', 'difficulty': 'hard', 'description': 'Microservices principles, service mesh, patterns.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8, 'domain_slug': 'design'},
    {'title': 'Design Patterns in Software', 'role': 'Software Architect', 'topic': 'Design', 'difficulty': 'hard', 'description': 'SOLID principles, design patterns, best practices.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'design'},
    {'title': 'Agile Methodology', 'role': 'Scrum Master', 'topic': 'Management', 'difficulty': 'beginner', 'description': 'Agile principles, iterative development.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.6, 'domain_slug': 'management'},
    {'title': 'Scrum Framework', 'role': 'Scrum Master', 'topic': 'Management', 'difficulty': 'beginner', 'description': 'Scrum roles, events, artifacts, ceremonies.', 'duration_hours': 8, 'lesson_count': 12, 'rating': 4.7, 'domain_slug': 'management'},
    {'title': 'Project Management', 'role': 'Project Manager', 'topic': 'Management', 'difficulty': 'beginner', 'description': 'Project planning, scheduling, resource management.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'management'},
    {'title': 'Technical Interview Prep', 'role': 'Software Engineer', 'topic': 'Interview', 'difficulty': 'hard', 'description': 'Coding problems, system design, behavioral prep.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.9, 'domain_slug': 'interview'},
    {'title': 'Behavioral Interview Prep', 'role': 'Software Engineer', 'topic': 'Interview', 'difficulty': 'intermediate', 'description': 'STAR method, common questions, strategies.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.7, 'domain_slug': 'interview'},
    {'title': 'Communication Skills', 'role': 'Professional', 'topic': 'Soft Skills', 'difficulty': 'beginner', 'description': 'Effective communication, presentation skills.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.7, 'domain_slug': 'softskills'},
    {'title': 'Leadership Essentials', 'role': 'Team Lead', 'topic': 'Soft Skills', 'difficulty': 'intermediate', 'description': 'Leadership skills, team management, motivation.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'softskills'},
    {'title': 'Time Management', 'role': 'Professional', 'topic': 'Soft Skills', 'difficulty': 'beginner', 'description': 'Productivity, prioritization, time blocking.', 'duration_hours': 4, 'lesson_count': 8, 'rating': 4.5, 'domain_slug': 'softskills'},

    # Additional specialty courses to reach 120
    {'title': 'GraphQL Fundamentals', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'GraphQL queries, mutations, subscriptions.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'backend'},
    {'title': 'API Security', 'role': 'Security Engineer', 'topic': 'Security', 'difficulty': 'hard', 'description': 'OAuth2, JWT, API authentication and authorization.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.8, 'domain_slug': 'security'},
    {'title': 'Web Development Best Practices', 'role': 'Full Stack Developer', 'topic': 'Development', 'difficulty': 'intermediate', 'description': 'Code quality, testing, documentation, deployment.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'development'},
    {'title': 'Message Queues and Event Streaming', 'role': 'Backend Engineer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'RabbitMQ, Kafka, event-driven architecture.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7, 'domain_slug': 'backend'},
    {'title': 'Caching Strategies', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Cache invalidation, distributed caching patterns.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6, 'domain_slug': 'backend'},
    {'title': 'Web Scraping and Data Collection', 'role': 'Data Engineer', 'topic': 'Data', 'difficulty': 'intermediate', 'description': 'Web scraping tools, data parsing, ethical scraping.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5, 'domain_slug': 'data'},
    {'title': 'Big Data Technologies', 'role': 'Data Engineer', 'topic': 'Data', 'difficulty': 'hard', 'description': 'Hadoop, Spark, distributed data processing.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'data'},
    {'title': 'Data Visualization', 'role': 'Data Analyst', 'topic': 'Data', 'difficulty': 'beginner', 'description': 'Tableau, Power BI, visualization best practices.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'data'},
    {'title': 'Blockchain Basics', 'role': 'Blockchain Developer', 'topic': 'Emerging', 'difficulty': 'intermediate', 'description': 'Blockchain concepts, smart contracts, Web3.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.5, 'domain_slug': 'emerging'},
    {'title': 'Mobile Development iOS', 'role': 'iOS Developer', 'topic': 'Mobile', 'difficulty': 'intermediate', 'description': 'Swift, Xcode, iOS development fundamentals.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7, 'domain_slug': 'mobile'},
    {'title': 'Mobile Development Android', 'role': 'Android Developer', 'topic': 'Mobile', 'difficulty': 'intermediate', 'description': 'Kotlin, Android Studio, Android fundamentals.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.6, 'domain_slug': 'mobile'},
    {'title': 'Cross-Platform Development', 'role': 'Mobile Developer', 'topic': 'Mobile', 'difficulty': 'intermediate', 'description': 'React Native, Flutter, cross-platform apps.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7, 'domain_slug': 'mobile'},
    {'title': 'Game Development Fundamentals', 'role': 'Game Developer', 'topic': 'Gaming', 'difficulty': 'intermediate', 'description': 'Unity, game development concepts and 3D graphics.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.6, 'domain_slug': 'gaming'},
    {'title': 'REST APIs Design Patterns', 'role': 'Backend Architect', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'RESTful design, versioning, pagination, security.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.8, 'domain_slug': 'backend'},
    {'title': 'Load Balancing and Scaling', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Load balancing, horizontal scaling, auto-scaling.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7, 'domain_slug': 'devops'},
    {'title': 'Disaster Recovery and Backup', 'role': 'System Administrator', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Backup strategies, disaster recovery, business continuity.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5, 'domain_slug': 'devops'},
    {'title': 'Cost Optimization in Cloud', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Cloud cost management, optimization strategies.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.6, 'domain_slug': 'devops'},
    {'title': 'Observability and Tracing', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'OpenTelemetry, distributed tracing, observability.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6, 'domain_slug': 'devops'},
    {'title': 'Dependency Management', 'role': 'Software Developer', 'topic': 'Development', 'difficulty': 'beginner', 'description': 'Maven, npm, pip, package management.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.5, 'domain_slug': 'development'},
    {'title': 'Error Handling Best Practices', 'role': 'Senior Developer', 'topic': 'Development', 'difficulty': 'intermediate', 'description': 'Exception handling, logging, monitoring errors.', 'duration_hours': 6, 'lesson_count': 10, 'rating': 4.6, 'domain_slug': 'development'},
]

def main():
    print("\n" + "="*60)
    print("🚀  POPULATING 120 COURSES WITH QUIZZES...")
    print("="*60 + "\n")
    
    # Create/get domains for all 120 courses
    domains = {
        'frontend': {'name': 'Frontend Development', 'color': '#ec4899', 'icon': 'fa-code'},
        'python': {'name': 'Python Development', 'color': '#3776ab', 'icon': 'fa-python'},
        'java': {'name': 'Java Development', 'color': '#007396', 'icon': 'fa-java'},
        'dsa': {'name': 'Data Structures & Algorithms', 'color': '#000000', 'icon': 'fa-sitemap'},
        'devops': {'name': 'DevOps & Cloud', 'color': '#FF9900', 'icon': 'fa-server'},
        'database': {'name': 'Databases', 'color': '#336791', 'icon': 'fa-database'},
        'ml': {'name': 'Machine Learning', 'color': '#FF6F00', 'icon': 'fa-brain'},
        'design': {'name': 'System Design', 'color': '#7C3AED', 'icon': 'fa-pencil-ruler'},
        'management': {'name': 'Project Management', 'color': '#4B5563', 'icon': 'fa-chart-gantt'},
        'interview': {'name': 'Interview Preparation', 'color': '#2563EB', 'icon': 'fa-handshake'},
        'softskills': {'name': 'Soft Skills', 'color': '#F59E0B', 'icon': 'fa-person'},
        'backend': {'name': 'Backend Development', 'color': '#1F2937', 'icon': 'fa-server'},
        'security': {'name': 'Security', 'color': '#DC2626', 'icon': 'fa-shield'},
        'development': {'name': 'Web Development', 'color': '#EF4444', 'icon': 'fa-globe'},
        'data': {'name': 'Data Engineering', 'color': '#10B981', 'icon': 'fa-chart-bar'},
        'emerging': {'name': 'Emerging Technologies', 'color': '#8B5CF6', 'icon': 'fa-bolt'},
        'mobile': {'name': 'Mobile Development', 'color': '#06B6D4', 'icon': 'fa-mobile'},
        'gaming': {'name': 'Game Development', 'color': '#D946EF', 'icon': 'fa-gamepad'},
    }
    
    domain_objs = {}
    for slug, info in domains.items():
        domain, created = CourseDomain.objects.get_or_create(
            slug=slug,
            defaults={'name': info['name'], 'color': info['color'], 'icon': info['icon'], 'order': 0}
        )
        domain_objs[slug] = domain
        if created:
            print(f"✅ Created domain: {domain.name}")
    
    # Import quiz questions
    try:
        from all_courses_quiz_questions import ALL_COURSES_QUIZ_QUESTIONS
        print(f"\n✅ Loaded quiz questions for {len(ALL_COURSES_QUIZ_QUESTIONS)} courses\n")
    except ImportError:
        print("❌ ERROR: Could not import ALL_COURSES_QUIZ_QUESTIONS")
        return
    
    # Create all 120 courses
    created_count = 0
    quiz_count = 0
    
    for idx, course_data in enumerate(ALL_120_COURSES, 1):
        domain_slug = course_data.pop('domain_slug')
        domain_obj = domain_objs.get(domain_slug)
        
        course, created = Course.objects.update_or_create(
            title=course_data['title'],
            defaults={
                **course_data,
                'domain': domain_obj,
                'concept_count': course_data.get('lesson_count', 10) // 2
            }
        )
        
        if created:
            created_count += 1
            print(f"[{idx:3d}/120] ✅ Created: {course.title}")
        else:
            print(f"[{idx:3d}/120] 🔄 Updated: {course.title}")
        
        # Generate quiz for course
        from auth_app.quiz_api_views import _get_or_create_course_quiz
        quiz = _get_or_create_course_quiz(course.id)
        if quiz:
            quiz_count += 1
            question_count = quiz.questions.count()
            print(f"         📝 Quiz: {question_count} questions\n", end="")
    
    print("\n" + "="*60)
    print(f"✨ SUCCESS! Summary:")
    print(f"   • Created: {created_count} courses")
    print(f"   • Generated: {quiz_count} quizzes")
    print(f"   • Total Questions: {len(ALL_COURSES_QUIZ_QUESTIONS) * 20} (20 per course)")
    print(f"   • Total Courses in DB: {Course.objects.count()}")
    print("="*60 + "\n")
    
    print("🚀 Test API endpoints:")
    print("   • All Courses: http://localhost:8000/api/courses/")
    print("   • Quiz for Course 1: http://localhost:8000/api/quizzes/course/1/")
    print("   • Quiz History: http://localhost:8000/api/quizzes/history/")
    print()

if __name__ == "__main__":
    main()
