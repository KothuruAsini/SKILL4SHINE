from django.core.management.base import BaseCommand
from auth_app.models import (
    CourseDomain, CourseVideo, TheoryConcept, Course, CourseMaterial
)


class Command(BaseCommand):
    help = 'Populate learning hub with 100+ courses across all domains'

    def handle(self, *args, **options):
        self.stdout.write("Starting to populate 100+ courses...")
        
        # Create domains
        domains = self._create_domains()
        
        # Create sample videos and concepts
        videos = self._create_sample_videos()
        concepts = self._create_sample_concepts()
        
        # Create 100+ courses
        self._create_all_courses(domains, videos, concepts)
        
        self.stdout.write(self.style.SUCCESS("✓ Successfully populated 100+ courses!"))

    def _create_domains(self):
        """Create all domain categories"""
        domains_data = [
            # Technical Domains
            {'name': 'Frontend', 'slug': 'frontend', 'description': 'HTML, CSS, JavaScript, React, Vue, Angular', 'icon': 'fa-code', 'color': '#3b82f6', 'order': 1},
            {'name': 'Backend', 'slug': 'backend', 'description': 'Node.js, Python, Java, Go, APIs', 'icon': 'fa-server', 'color': '#10b981', 'order': 2},
            {'name': 'Data Science', 'slug': 'data-science', 'description': 'Python, R, Statistics, Data Analysis', 'icon': 'fa-chart-bar', 'color': '#8b5cf6', 'order': 3},
            {'name': 'AI/ML', 'slug': 'ai-ml', 'description': 'Machine Learning, Deep Learning, NLP', 'icon': 'fa-brain', 'color': '#ec4899', 'order': 4},
            {'name': 'Cloud', 'slug': 'cloud', 'description': 'AWS, Azure, GCP, Cloud Architecture', 'icon': 'fa-cloud', 'color': '#06b6d4', 'order': 5},
            {'name': 'DevOps', 'slug': 'devops', 'description': 'Docker, Kubernetes, CI/CD, Automation', 'icon': 'fa-cogs', 'color': '#f59e0b', 'order': 6},
            {'name': 'Cybersecurity', 'slug': 'cybersecurity', 'description': 'Security, Pen Testing, Network Security', 'icon': 'fa-shield-alt', 'color': '#ef4444', 'order': 7},
            
            # Soft Skills Domains
            {'name': 'HR', 'slug': 'hr', 'description': 'Human Resources, Recruitment, Policies', 'icon': 'fa-users', 'color': '#14b8a6', 'order': 8},
            {'name': 'Behavioral', 'slug': 'behavioral', 'description': 'Communication, Leadership, Teamwork', 'icon': 'fa-handshake', 'color': '#f97316', 'order': 9},
            {'name': 'Aptitude', 'slug': 'aptitude', 'description': 'Logical Reasoning, Quantitative, Verbal', 'icon': 'fa-calculator', 'color': '#84cc16', 'order': 10},
            {'name': 'Management', 'slug': 'management', 'description': 'Project Management, Agile, Scrum', 'icon': 'fa-tasks', 'color': '#6366f1', 'order': 11},
        ]

        domains = {}
        for domain_data in domains_data:
            domain, created = CourseDomain.objects.get_or_create(
                name=domain_data['name'],
                defaults={k: v for k, v in domain_data.items() if k != 'name'}
            )
            domains[domain_data['slug']] = domain
            if created:
                self.stdout.write(f"  ✓ Created domain: {domain.name}")

        return domains

    def _create_sample_videos(self):
        """Create sample videos"""
        videos_data = [
            {'title': 'Introduction to Programming', 'description': 'Learn programming basics', 'video_url': 'https://youtube.com/embed/zOjov-2OZ0E', 'duration_minutes': 30, 'difficulty': 'beginner'},
            {'title': 'Web Development Basics', 'description': 'HTML, CSS, JavaScript fundamentals', 'video_url': 'https://youtube.com/embed/UB1O30fR-EE', 'duration_minutes': 45, 'difficulty': 'beginner'},
            {'title': 'Python for Data Science', 'description': 'Python programming for data analysis', 'video_url': 'https://youtube.com/embed/_uQrJ0TkZlc', 'duration_minutes': 60, 'difficulty': 'intermediate'},
            {'title': 'Machine Learning Fundamentals', 'description': 'Introduction to ML algorithms', 'video_url': 'https://youtube.com/embed/i_LwzRVP7bg', 'duration_minutes': 50, 'difficulty': 'intermediate'},
            {'title': 'Cloud Computing Essentials', 'description': 'AWS, Azure basics', 'video_url': 'https://youtube.com/embed/SOTamWNgDKc', 'duration_minutes': 40, 'difficulty': 'beginner'},
        ]
        
        videos = {}
        for i, video_data in enumerate(videos_data, 1):
            video, _ = CourseVideo.objects.get_or_create(
                title=video_data['title'],
                defaults=video_data
            )
            videos[i] = video
        
        return videos

    def _create_sample_concepts(self):
        """Create sample concepts"""
        concepts_data = [
            {'title': 'Programming Basics', 'description': 'Variables, loops, functions', 'domain': 'Frontend', 'topic': 'Programming', 'difficulty': 'beginner', 'importance_score': 10},
            {'title': 'Data Structures', 'description': 'Arrays, linked lists, trees', 'domain': 'Backend', 'topic': 'Data Structures', 'difficulty': 'intermediate', 'importance_score': 10},
            {'title': 'Statistics Fundamentals', 'description': 'Mean, median, probability', 'domain': 'Data Science', 'topic': 'Statistics', 'difficulty': 'beginner', 'importance_score': 9},
            {'title': 'Neural Networks', 'description': 'Deep learning basics', 'domain': 'AI/ML', 'topic': 'Deep Learning', 'difficulty': 'hard', 'importance_score': 10},
            {'title': 'Cloud Architecture', 'description': 'Scalable systems design', 'domain': 'Cloud', 'topic': 'Architecture', 'difficulty': 'hard', 'importance_score': 9},
            {'title': 'Docker Containers', 'description': 'Containerization basics', 'domain': 'DevOps', 'topic': 'Containers', 'difficulty': 'intermediate', 'importance_score': 9},
            {'title': 'Network Security', 'description': 'Security fundamentals', 'domain': 'Cybersecurity', 'topic': 'Security', 'difficulty': 'intermediate', 'importance_score': 10},
            {'title': 'Leadership Skills', 'description': 'Team leadership basics', 'domain': 'Behavioral', 'topic': 'Leadership', 'difficulty': 'beginner', 'importance_score': 8},
            {'title': 'Problem Solving', 'description': 'Logical thinking skills', 'domain': 'Aptitude', 'topic': 'Logic', 'difficulty': 'intermediate', 'importance_score': 9},
            {'title': 'Project Management', 'description': 'PM methodologies', 'domain': 'Management', 'topic': 'PM', 'difficulty': 'intermediate', 'importance_score': 8},
        ]
        
        concepts = {}
        for i, concept_data in enumerate(concepts_data, 1):
            concept, _ = TheoryConcept.objects.get_or_create(
                title=concept_data['title'],
                domain=concept_data['domain'],
                defaults=concept_data
            )
            concepts[i] = concept
        
        return concepts

    def _create_all_courses(self, domains, videos, concepts):
        """Create 100+ courses across all domains"""
        
        # Define all 100+ courses with complete descriptions
        courses_data = [
            # ============= FRONTEND COURSES (15) =============
            {'title': 'HTML5 Complete Guide', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Master HTML5 from basics to advanced features including semantic elements, forms, multimedia, canvas, geolocation, and web storage. Build responsive websites from scratch with proper structure and accessibility.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8},
            {'title': 'CSS3 Modern Design', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Learn CSS3 styling, animations, transitions, flexbox, grid layouts, and responsive design. Create beautiful, modern web interfaces with custom properties and advanced selectors.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.7},
            {'title': 'JavaScript Fundamentals', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Complete JavaScript course covering variables, functions, objects, arrays, DOM manipulation, events, and ES6+ features. Build interactive web applications from scratch.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.9},
            {'title': 'React.js Masterclass', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Master React.js including components, hooks, state management, context API, Redux, routing, and server-side rendering. Build production-ready single page applications.', 'duration_hours': 20, 'lesson_count': 35, 'rating': 4.9},
            {'title': 'Vue.js Complete Course', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Learn Vue.js 3, Composition API, Vuex, Vue Router, and building modern web applications. Create reactive interfaces with this progressive framework.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.7},
            {'title': 'Angular Framework', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Master Angular including components, services, dependency injection, routing, forms, HTTP, RxJS, and testing. Build enterprise-grade applications.', 'duration_hours': 18, 'lesson_count': 32, 'rating': 4.6},
            {'title': 'TypeScript Deep Dive', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Learn TypeScript from basics to advanced types, generics, decorators, and configuration. Write type-safe JavaScript applications for better maintainability.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8},
            {'title': 'Next.js & SSR', 'role': 'Full Stack Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Master Next.js, server-side rendering, static site generation, API routes, and deployment. Build SEO-friendly React applications with optimal performance.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'Tailwind CSS Framework', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Learn Tailwind CSS utility classes, responsive design, dark mode, and building modern UIs quickly. Speed up your styling workflow significantly.', 'duration_hours': 10, 'lesson_count': 18, 'rating': 4.9},
            {'title': 'SASS/SCSS Preprocessor', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Master SASS variables, mixins, nesting, inheritance, and modular styling. Write maintainable and reusable CSS code for large projects.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.5},
            {'title': 'Webpack & Build Tools', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Learn Webpack configuration, code splitting, lazy loading, optimization, and build pipelines. Create efficient development and production builds.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6},
            {'title': 'Responsive Web Design', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'beginner', 'description': 'Master responsive design principles, media queries, mobile-first approach, and cross-browser compatibility. Design for all device sizes effectively.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7},
            {'title': 'Web Accessibility (a11y)', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'intermediate', 'description': 'Learn WCAG guidelines, ARIA roles, screen reader optimization, keyboard navigation, and creating inclusive web experiences for everyone.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6},
            {'title': 'PWA Development', 'role': 'Frontend Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Build Progressive Web Apps with service workers, offline support, push notifications, and installability. Create app-like experiences on the web.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.7},
            {'title': 'Frontend Performance', 'role': 'Senior Frontend Developer', 'topic': 'Frontend', 'difficulty': 'hard', 'description': 'Optimize Core Web Vitals, lazy loading, code splitting, image optimization, and caching strategies. Build blazing fast web applications.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8},

            # ============= BACKEND COURSES (15) =============
            {'title': 'Node.js Backend Development', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Master Node.js, Express, REST APIs, authentication, middleware, and database integration. Build scalable server-side applications with JavaScript.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.8},
            {'title': 'Python Django Framework', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Learn Django ORM, admin panel, authentication, REST APIs, and deployment. Build secure and scalable Python web applications efficiently.', 'duration_hours': 20, 'lesson_count': 34, 'rating': 4.7},
            {'title': 'Flask Microframework', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'beginner', 'description': 'Master Flask routing, templates, database integration, and building lightweight Python web applications. Perfect for microservices and APIs.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6},
            {'title': 'FastAPI Modern Python', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Learn FastAPI for building high-performance APIs with automatic documentation, Pydantic validation, and async support. Modern Python backend development.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.9},
            {'title': 'Java Spring Boot', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Master Spring Boot, dependency injection, REST APIs, data JPA, security, and microservices. Build enterprise Java applications at scale.', 'duration_hours': 22, 'lesson_count': 38, 'rating': 4.7},
            {'title': 'Go Programming', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Learn Go programming language, goroutines, channels, concurrency patterns, and building high-performance backend services.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'PHP Laravel Framework', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Master Laravel MVC, Eloquent ORM, Blade templates, authentication, and API development. Build modern PHP applications quickly.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.6},
            {'title': 'GraphQL API Development', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Learn GraphQL schema, resolvers, mutations, subscriptions, and Apollo Server. Build flexible APIs that clients can customize.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7},
            {'title': 'REST API Design', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Master REST API design principles, versioning, authentication, rate limiting, documentation with Swagger, and best practices for scalable APIs.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.8},
            {'title': 'Microservices Architecture', 'role': 'Senior Backend Developer', 'topic': 'Backend', 'difficulty': 'expert', 'description': 'Learn microservices design, service discovery, API gateways, message queues, distributed tracing, and building resilient distributed systems.', 'duration_hours': 24, 'lesson_count': 40, 'rating': 4.9},
            {'title': 'Python for Backend', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'beginner', 'description': 'Complete Python backend development course covering fundamentals, databases, APIs, and deployment. Build your first server applications.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.7},
            {'title': 'Ruby on Rails', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Master Ruby on Rails conventions, ActiveRecord, RESTful routing, and building database-driven web applications rapidly.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.5},
            {'title': 'Database Design', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'intermediate', 'description': 'Learn database design, normalization, indexing, query optimization, and relational database concepts. Build efficient data models.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.8},
            {'title': 'Authentication & Security', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Master JWT, OAuth, session management, password hashing, CSRF protection, and securing backend APIs from common vulnerabilities.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.8},
            {'title': 'Caching Strategies', 'role': 'Backend Developer', 'topic': 'Backend', 'difficulty': 'hard', 'description': 'Learn Redis, Memcached, cache invalidation strategies, distributed caching, and optimizing application performance with caching.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.7},

            # ============= DATA SCIENCE COURSES (12) =============
            {'title': 'Python for Data Science', 'role': 'Data Analyst', 'topic': 'Data Science', 'difficulty': 'beginner', 'description': 'Master Python programming for data analysis including NumPy, Pandas, data cleaning, transformation, and visualization. Start your data science journey here.', 'duration_hours': 20, 'lesson_count': 35, 'rating': 4.9},
            {'title': 'Data Analysis with Pandas', 'role': 'Data Analyst', 'topic': 'Data Science', 'difficulty': 'intermediate', 'description': 'Deep dive into Pandas for data manipulation, aggregation, time series analysis, and handling large datasets efficiently.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.8},
            {'title': 'Data Visualization', 'role': 'Data Analyst', 'topic': 'Data Science', 'difficulty': 'beginner', 'description': 'Learn Matplotlib, Seaborn, and interactive visualizations. Create compelling charts and dashboards to communicate data insights effectively.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7},
            {'title': 'Statistics Fundamentals', 'role': 'Data Scientist', 'topic': 'Data Science', 'difficulty': 'beginner', 'description': 'Master descriptive and inferential statistics, hypothesis testing, probability distributions, and statistical reasoning for data science.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.8},
            {'title': 'SQL for Data Analysis', 'role': 'Data Analyst', 'topic': 'Data Science', 'difficulty': 'beginner', 'description': 'Learn SQL from basics to advanced queries, window functions, CTEs, and analyzing data directly in databases.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.9},
            {'title': 'Excel for Data Analysis', 'role': 'Data Analyst', 'topic': 'Data Science', 'difficulty': 'beginner', 'description': 'Master Excel for data analysis including pivot tables, VLOOKUP, charts, and advanced formulas. Essential skills for any data professional.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6},
            {'title': 'Data Wrangling Techniques', 'role': 'Data Engineer', 'topic': 'Data Science', 'difficulty': 'intermediate', 'description': 'Learn data cleaning, transformation, handling missing values, feature engineering, and preparing data for machine learning models.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.7},
            {'title': 'Exploratory Data Analysis', 'role': 'Data Scientist', 'topic': 'Data Science', 'difficulty': 'intermediate', 'description': 'Master EDA techniques, pattern discovery, correlation analysis, and generating actionable insights from raw datasets.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8},
            {'title': 'Big Data Fundamentals', 'role': 'Data Engineer', 'topic': 'Data Science', 'difficulty': 'hard', 'description': 'Learn Hadoop, Spark, distributed computing, and processing massive datasets. Handle big data challenges effectively.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.7},
            {'title': 'Data Pipeline Building', 'role': 'Data Engineer', 'topic': 'Data Science', 'difficulty': 'hard', 'description': 'Build robust ETL pipelines with Apache Airflow, data orchestration, scheduling, and automated data workflows.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'Business Intelligence', 'role': 'BI Developer', 'topic': 'Data Science', 'difficulty': 'intermediate', 'description': 'Learn BI tools, dashboard creation, data warehousing, and turning data into actionable business insights.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Time Series Analysis', 'role': 'Data Scientist', 'topic': 'Data Science', 'difficulty': 'hard', 'description': 'Master time series forecasting, ARIMA, seasonal decomposition, and predicting future trends from historical data.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7},

            # ============= AI/ML COURSES (12) =============
            {'title': 'Machine Learning Fundamentals', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'intermediate', 'description': 'Master machine learning algorithms including supervised learning, unsupervised learning, regression, classification, and model evaluation techniques.', 'duration_hours': 24, 'lesson_count': 40, 'rating': 4.9},
            {'title': 'Deep Learning with TensorFlow', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Learn neural networks, CNNs, RNNs, TensorFlow framework, and building deep learning models for image and text processing.', 'duration_hours': 22, 'lesson_count': 36, 'rating': 4.8},
            {'title': 'PyTorch Deep Learning', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Master PyTorch framework, autograd, neural network building, and state-of-the-art deep learning implementations.', 'duration_hours': 20, 'lesson_count': 34, 'rating': 4.9},
            {'title': 'Natural Language Processing', 'role': 'NLP Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Learn text processing, tokenization, embeddings, transformers, sentiment analysis, and building NLP applications.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8},
            {'title': 'Computer Vision', 'role': 'CV Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Master image processing, object detection, image segmentation, face recognition, and building computer vision applications.', 'duration_hours': 22, 'lesson_count': 36, 'rating': 4.7},
            {'title': 'Reinforcement Learning', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'expert', 'description': 'Learn Q-learning, deep Q-networks, policy gradients, and training agents for sequential decision making problems.', 'duration_hours': 18, 'lesson_count': 28, 'rating': 4.7},
            {'title': 'AI for Games', 'role': 'Game Developer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Implement AI algorithms for game development including pathfinding, decision trees, and intelligent game agents.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'AI Product Development', 'role': 'Product Manager', 'topic': 'AI/ML', 'difficulty': 'intermediate', 'description': 'Learn to identify AI opportunities, scope AI projects, manage data requirements, and bring AI products to market.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.5},
            {'title': 'ML Model Deployment', 'role': 'ML Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Master ML model deployment with Docker, Kubernetes, MLflow, model serving, and MLOps practices for production ML systems.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'AI Ethics & Bias', 'role': 'Data Scientist', 'topic': 'AI/ML', 'difficulty': 'intermediate', 'description': 'Understand AI ethics, algorithmic bias, fairness in ML, responsible AI development, and building ethical AI systems.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6},
            {'title': 'Chatbot Development', 'role': 'AI Developer', 'topic': 'AI/ML', 'difficulty': 'intermediate', 'description': 'Build intelligent chatbots with NLP, dialog management, intent recognition, and integration with messaging platforms.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7},
            {'title': 'AI in Healthcare', 'role': 'Healthcare AI Engineer', 'topic': 'AI/ML', 'difficulty': 'hard', 'description': 'Learn AI applications in healthcare, medical image analysis, drug discovery, predictive diagnostics, and healthcare AI ethics.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7},

            # ============= CLOUD COURSES (10) =============
            {'title': 'AWS Solutions Architect', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Master AWS services including EC2, S3, Lambda, RDS, VPC, and designing scalable, highly available cloud architectures.', 'duration_hours': 24, 'lesson_count': 40, 'rating': 4.9},
            {'title': 'Azure Cloud Platform', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Learn Azure services, virtual machines, Azure Functions, Cosmos DB, and building applications on Microsoft Azure cloud.', 'duration_hours': 20, 'lesson_count': 34, 'rating': 4.7},
            {'title': 'Google Cloud Platform', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Master GCP services, Compute Engine, Cloud Functions, BigQuery, and Google Cloud architecture best practices.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8},
            {'title': 'Cloud Computing Basics', 'role': 'Cloud Engineer', 'topic': 'Cloud', 'difficulty': 'beginner', 'description': 'Introduction to cloud computing concepts, IaaS, PaaS, SaaS, cloud deployment models, and understanding cloud infrastructure.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6},
            {'title': 'Serverless Architecture', 'role': 'Cloud Architect', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Learn serverless computing, AWS Lambda, Azure Functions, event-driven architectures, and building applications without managing servers.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.8},
            {'title': 'Cloud Security', 'role': 'Security Engineer', 'topic': 'Cloud', 'difficulty': 'hard', 'description': 'Master cloud security best practices, identity management, encryption, compliance, and securing cloud infrastructure.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'Cloud Migration', 'role': 'Cloud Architect', 'topic': 'Cloud', 'difficulty': 'hard', 'description': 'Learn strategies for migrating applications to the cloud, hybrid clouds, and modernization approaches.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Kubernetes Administration', 'role': 'DevOps Engineer', 'topic': 'Cloud', 'difficulty': 'hard', 'description': 'Master Kubernetes, pods, services, deployments, helm charts, and container orchestration for production environments.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.9},
            {'title': 'Cloud Cost Optimization', 'role': 'Cloud Architect', 'topic': 'Cloud', 'difficulty': 'intermediate', 'description': 'Learn to optimize cloud spending, cost modeling, reserved instances, and maximizing ROI on cloud investments.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.5},
            {'title': 'Multi-Cloud Strategy', 'role': 'Cloud Architect', 'topic': 'Cloud', 'difficulty': 'expert', 'description': 'Design multi-cloud architectures, avoid vendor lock-in, and leverage best services from multiple cloud providers.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7},

            # ============= DEVOPS COURSES (10) =============
            {'title': 'Docker Containerization', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'beginner', 'description': 'Master Docker basics, containers, images, Dockerfiles, volumes, networking, and containerizing applications for consistent deployment.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.9},
            {'title': 'Kubernetes Deep Dive', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Complete Kubernetes course covering pods, services, deployments, configmaps, secrets, ingress, and production cluster management.', 'duration_hours': 22, 'lesson_count': 36, 'rating': 4.9},
            {'title': 'CI/CD Pipeline Design', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Learn Jenkins, GitLab CI, GitHub Actions, building automated pipelines, testing, and continuous delivery practices.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.8},
            {'title': 'Infrastructure as Code', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Master Terraform, CloudFormation, infrastructure provisioning, versioning, and managing infrastructure programmatically.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'Ansible Automation', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Learn Ansible playbooks, automation, configuration management, and orchestrating infrastructure tasks efficiently.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7},
            {'title': 'DevOps Culture & Practices', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'beginner', 'description': 'Understand DevOps culture, Agile practices, collaboration between teams, and implementing DevOps in organizations.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.5},
            {'title': 'Monitoring & Logging', 'role': 'DevOps Engineer', 'topic': 'DevOps', 'difficulty': 'intermediate', 'description': 'Learn Prometheus, Grafana, ELK stack, centralized logging, alerting, and observability in production systems.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.7},
            {'title': 'Git & Version Control', 'role': 'Developer', 'topic': 'DevOps', 'difficulty': 'beginner', 'description': 'Master Git commands, branching strategies, pull requests, code review, and collaborative development workflows.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8},
            {'title': 'Linux System Administration', 'role': 'System Admin', 'topic': 'DevOps', 'difficulty': 'beginner', 'description': 'Learn Linux commands, file system, permissions, processes, networking, and system administration fundamentals.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.7},
            {'title': 'Site Reliability Engineering', 'role': 'SRE', 'topic': 'DevOps', 'difficulty': 'hard', 'description': 'Master SRE practices, SLAs, error budgets, incident management, post-mortems, and ensuring system reliability at scale.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},

            # ============= CYBERSECURITY COURSES (10) =============
            {'title': 'Cybersecurity Fundamentals', 'role': 'Security Analyst', 'topic': 'Cybersecurity', 'difficulty': 'beginner', 'description': 'Learn security concepts, threats, vulnerabilities, attack vectors, and building a foundation in cybersecurity principles.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.8},
            {'title': 'Network Security', 'role': 'Security Engineer', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Master firewalls, VPNs, IDS/IPS, network segmentation, and protecting network infrastructure from threats.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.7},
            {'title': 'Penetration Testing', 'role': 'Penetration Tester', 'topic': 'Cybersecurity', 'difficulty': 'hard', 'description': 'Learn ethical hacking, vulnerability assessment, exploitation techniques, and conducting authorized security tests.', 'duration_hours': 22, 'lesson_count': 36, 'rating': 4.9},
            {'title': 'Web Application Security', 'role': 'Security Engineer', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Master OWASP Top 10, SQL injection, XSS, CSRF, secure coding practices, and protecting web applications.', 'duration_hours': 18, 'lesson_count': 30, 'rating': 4.9},
            {'title': 'Security Operations', 'role': 'SOC Analyst', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Learn SIEM, threat hunting, incident response, malware analysis, and security operations center practices.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7},
            {'title': 'Cryptography Basics', 'role': 'Security Engineer', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Understand encryption, hashing, digital signatures, PKI, and cryptographic protocols for secure communications.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Incident Response', 'role': 'Security Analyst', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Learn incident response procedures, containment, eradication, recovery, and post-incident analysis.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7},
            {'title': 'Identity & Access Management', 'role': 'Security Engineer', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Master IAM, authentication, authorization, role-based access, and managing user identities securely.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Malware Analysis', 'role': 'Security Researcher', 'topic': 'Cybersecurity', 'difficulty': 'expert', 'description': 'Learn static and dynamic malware analysis, reverse engineering, sandboxing, and analyzing malicious software.', 'duration_hours': 20, 'lesson_count': 32, 'rating': 4.8},
            {'title': 'Compliance & Regulations', 'role': 'Compliance Officer', 'topic': 'Cybersecurity', 'difficulty': 'intermediate', 'description': 'Understand GDPR, HIPAA, PCI-DSS, SOC 2, compliance frameworks, and regulatory requirements for security.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.5},

            # ============= HR COURSES (6) =============
            {'title': 'HR Fundamentals', 'role': 'HR Professional', 'topic': 'HR', 'difficulty': 'beginner', 'description': 'Learn HR basics, recruitment, employee relations, performance management, and building essential HR skills for professionals.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Recruitment & Selection', 'role': 'HR Recruiter', 'topic': 'HR', 'difficulty': 'intermediate', 'description': 'Master recruitment process, job descriptions, interviewing techniques, candidate assessment, and hiring best practices.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.7},
            {'title': 'Employee Relations', 'role': 'HR Manager', 'topic': 'HR', 'difficulty': 'intermediate', 'description': 'Learn conflict resolution, employee engagement, workplace communication, and building positive work environments.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.5},
            {'title': 'Performance Management', 'role': 'HR Manager', 'topic': 'HR', 'difficulty': 'intermediate', 'description': 'Master performance appraisal systems, feedback techniques, goal setting, and driving employee performance.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.6},
            {'title': 'Compensation & Benefits', 'role': 'HR Analyst', 'topic': 'HR', 'difficulty': 'intermediate', 'description': 'Learn salary structures, benefits administration, compensation strategies, and rewarding employees fairly.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.5},
            {'title': 'HR Analytics', 'role': 'HR Analyst', 'topic': 'HR', 'difficulty': 'hard', 'description': 'Use data analytics for HR decisions, workforce planning, turnover analysis, and measuring HR impact on business.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.7},

            # ============= BEHAVIORAL COURSES (8) =============
            {'title': 'Behavioral Interview Prep', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'beginner', 'description': 'Master the STAR method, storytelling techniques, and answering behavioral questions confidently. Learn how to showcase your soft skills effectively in interviews.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.9},
            {'title': 'Communication Skills', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'beginner', 'description': 'Improve verbal and written communication, active listening, presentation skills, and effective workplace communication.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7},
            {'title': 'Leadership Skills', 'role': 'Team Lead', 'topic': 'Behavioral', 'difficulty': 'intermediate', 'description': 'Develop leadership qualities, team management, decision making, delegation, and inspiring others to achieve goals.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.8},
            {'title': 'Teamwork & Collaboration', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'beginner', 'description': 'Learn effective teamwork, cross-functional collaboration, conflict resolution, and building high-performing teams.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.6},
            {'title': 'Problem Solving', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'intermediate', 'description': 'Master problem-solving frameworks, critical thinking, decision-making strategies, and approaching challenges systematically.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.7},
            {'title': 'Time Management', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'beginner', 'description': 'Learn prioritization, productivity techniques, deadline management, and maximizing efficiency in your work.', 'duration_hours': 8, 'lesson_count': 12, 'rating': 4.6},
            {'title': 'Negotiation Skills', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'intermediate', 'description': 'Master negotiation tactics, salary negotiations, conflict resolution, and achieving win-win outcomes in discussions.', 'duration_hours': 10, 'lesson_count': 16, 'rating': 4.8},
            {'title': 'Presentation Skills', 'role': 'Any Role', 'topic': 'Behavioral', 'difficulty': 'beginner', 'description': 'Learn to create compelling presentations, public speaking, engaging audiences, and delivering impactful presentations.', 'duration_hours': 8, 'lesson_count': 14, 'rating': 4.7},

            # ============= APTITUDE COURSES (6) =============
            {'title': 'Quantitative Aptitude', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'beginner', 'description': 'Master arithmetic, algebra, geometry, number systems, and quantitative reasoning. Build strong math fundamentals for competitive exams.', 'duration_hours': 20, 'lesson_count': 35, 'rating': 4.7},
            {'title': 'Logical Reasoning', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'intermediate', 'description': 'Learn logical thinking, pattern recognition, syllogisms, blood relations, and analytical reasoning problems.', 'duration_hours': 16, 'lesson_count': 28, 'rating': 4.6},
            {'title': 'Verbal Ability', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'beginner', 'description': 'Improve vocabulary, grammar, reading comprehension, sentence completion, and verbal reasoning skills.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.5},
            {'title': 'Data Interpretation', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'intermediate', 'description': 'Master interpreting charts, graphs, tables, and analyzing data quickly for decision making.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.6},
            {'title': 'Critical Reasoning', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'hard', 'description': 'Learn advanced logical reasoning, assumptions, conclusions, inferences, and critical thinking for complex problems.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.7},
            {'title': 'Mental Ability', 'role': 'Any Role', 'topic': 'Aptitude', 'difficulty': 'intermediate', 'description': 'Develop mental math skills, quick calculations, memory techniques, and improving cognitive abilities.', 'duration_hours': 12, 'lesson_count': 20, 'rating': 4.5},

            # ============= MANAGEMENT COURSES (6) =============
            {'title': 'Project Management', 'role': 'Project Manager', 'topic': 'Management', 'difficulty': 'intermediate', 'description': 'Master project planning, execution, monitoring, risk management, and delivering projects on time and within budget.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.8},
            {'title': 'Agile & Scrum', 'role': 'Scrum Master', 'topic': 'Management', 'difficulty': 'intermediate', 'description': 'Learn Agile methodology, Scrum framework, sprints, stand-ups, retrospectives, and iterative development.', 'duration_hours': 14, 'lesson_count': 24, 'rating': 4.9},
            {'title': 'Product Management', 'role': 'Product Manager', 'topic': 'Management', 'difficulty': 'intermediate', 'description': 'Learn product strategy, roadmapping, user research, prioritization, and bringing products to market successfully.', 'duration_hours': 16, 'lesson_count': 26, 'rating': 4.7},
            {'title': 'Strategic Management', 'role': 'Manager', 'topic': 'Management', 'difficulty': 'hard', 'description': 'Understand strategic planning, competitive analysis, business strategy, and organizational leadership.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
            {'title': 'Risk Management', 'role': 'Project Manager', 'topic': 'Management', 'difficulty': 'intermediate', 'description': 'Learn to identify, assess, and mitigate risks in projects and business operations effectively.', 'duration_hours': 12, 'lesson_count': 18, 'rating': 4.5},
            {'title': 'Quality Management', 'role': 'Quality Manager', 'topic': 'Management', 'difficulty': 'intermediate', 'description': 'Master quality assurance, Six Sigma, continuous improvement, and ensuring excellence in deliverables.', 'duration_hours': 14, 'lesson_count': 22, 'rating': 4.6},
        ]

        # Create all courses
        created_count = 0
        for course_data in courses_data:
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults=course_data
            )
            if created:
                created_count += 1
                # Add some sample materials
                if videos.get(1):
                    CourseMaterial.objects.create(
                        course=course,
                        material_type='video',
                        video=videos[1],
                        order=1
                    )
                if concepts.get(1):
                    CourseMaterial.objects.create(
                        course=course,
                        material_type='concept',
                        concept=concepts[1],
                        order=2
                    )
                self.stdout.write(f"  ✓ Created course: {course.title}")

        self.stdout.write(self.style.SUCCESS(f"✓ Created {created_count} courses!"))
