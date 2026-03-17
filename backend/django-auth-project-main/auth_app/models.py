from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=[
        ('student', 'Student'),
        ('recruiter', 'Recruiter'),
        ('admin', 'Admin')
    ], default='student')
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True)
    phone = models.CharField(max_length=15, null=True, blank=True)
    bio = models.TextField(null=True, blank=True)
    linkedin_url = models.URLField(null=True, blank=True)
    github_url = models.URLField(null=True, blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username

class OTP(models.Model):
    email = models.EmailField()
    otp_code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.email} - {self.otp_code}"

class Interview(models.Model):
    INTERVIEW_TYPES = [
        ('technical', 'Technical'),
        ('behavioral', 'Behavioral'),
        ('communication', 'Communication'),
        ('system_design', 'System Design'),
    ]

    DIFFICULTY_LEVELS = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('hard', 'Hard'),
        ('expert', 'Expert'),
    ]

    MODES = [
        ('free', 'Free'),
        ('premium', 'Premium'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='interviews')
    interview_type = models.CharField(max_length=20, choices=INTERVIEW_TYPES)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_LEVELS)
    mode = models.CharField(max_length=10, choices=MODES, default='free')
    job_role = models.CharField(max_length=100)
    domain = models.CharField(max_length=100, null=True, blank=True)
    duration_minutes = models.IntegerField(default=30)
    score = models.IntegerField(null=True, blank=True)
    recommendation = models.CharField(max_length=20, choices=[
        ('strong_hire', 'Strong Hire'),
        ('hire', 'Hire'),
        ('lean_hire', 'Lean Hire'),
        ('no_hire', 'No Hire'),
    ], null=True, blank=True)

    # Video and recording data
    video_recording = models.FileField(upload_to='interview_videos/', null=True, blank=True)
    screen_recording = models.FileField(upload_to='screen_recordings/', null=True, blank=True)
    transcript = models.JSONField(null=True, blank=True)  # Store Q&A pairs

    # Analysis data
    strengths = models.JSONField(null=True, blank=True)  # List of strengths
    weaknesses = models.JSONField(null=True, blank=True)  # List of weaknesses
    feedback = models.TextField(null=True, blank=True)

    # Timing data
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    time_taken_seconds = models.IntegerField(null=True, blank=True)

    # Proctoring data
    proctoring_alerts = models.JSONField(null=True, blank=True)  # List of alerts during interview
    violations_count = models.IntegerField(default=0)

    # Metadata
    user_agent = models.TextField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.interview_type} ({self.difficulty})"

    def get_duration_display(self):
        return f"{self.duration_minutes} minutes"

    def get_completion_rate(self):
        if not self.transcript:
            return 0
        answered = sum(1 for qa in self.transcript if qa.get('answer', '').strip())
        total = len(self.transcript)
        return round((answered / total) * 100) if total > 0 else 0

class InterviewAnalytics(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='interview_analytics')
    total_interviews = models.IntegerField(default=0)
    average_score = models.FloatField(default=0)
    best_score = models.IntegerField(default=0)
    worst_score = models.IntegerField(default=0)
    improvement_trend = models.FloatField(default=0)  # Percentage improvement over time

    # Breakdown by type
    technical_interviews = models.IntegerField(default=0)
    behavioral_interviews = models.IntegerField(default=0)
    communication_interviews = models.IntegerField(default=0)
    system_design_interviews = models.IntegerField(default=0)

    # Time statistics
    total_time_spent = models.IntegerField(default=0)  # in minutes
    average_interview_duration = models.FloatField(default=0)

    # Performance by difficulty
    beginner_avg_score = models.FloatField(default=0)
    intermediate_avg_score = models.FloatField(default=0)
    hard_avg_score = models.FloatField(default=0)
    expert_avg_score = models.FloatField(default=0)

    # Proctoring statistics
    total_violations = models.IntegerField(default=0)
    proctoring_alerts_count = models.IntegerField(default=0)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} Interview Analytics"

    def update_stats(self):
        interviews = self.user.interviews.all()
        if not interviews.exists():
            return

        self.total_interviews = interviews.count()
        scores = [i.score for i in interviews if i.score is not None]
        if scores:
            self.average_score = sum(scores) / len(scores)
            self.best_score = max(scores)
            self.worst_score = min(scores)

        # Calculate improvement trend (last 5 vs first 5 interviews)
        if len(scores) >= 10:
            first_five = scores[:5]
            last_five = scores[-5:]
            first_avg = sum(first_five) / len(first_five)
            last_avg = sum(last_five) / len(last_five)
            if first_avg > 0:
                self.improvement_trend = ((last_avg - first_avg) / first_avg) * 100

        # Update type breakdowns
        self.technical_interviews = interviews.filter(interview_type='technical').count()
        self.behavioral_interviews = interviews.filter(interview_type='behavioral').count()
        self.communication_interviews = interviews.filter(interview_type='communication').count()
        self.system_design_interviews = interviews.filter(interview_type='system_design').count()

        # Update time statistics
        completed_interviews = interviews.filter(completed_at__isnull=False)
        if completed_interviews.exists():
            total_seconds = sum(i.time_taken_seconds or 0 for i in completed_interviews)
            self.total_time_spent = total_seconds // 60
            self.average_interview_duration = total_seconds / len(completed_interviews) / 60

        # Update difficulty scores
        for difficulty in ['beginner', 'intermediate', 'hard', 'expert']:
            diff_scores = [i.score for i in interviews.filter(difficulty=difficulty) if i.score is not None]
            if diff_scores:
                setattr(self, f'{difficulty}_avg_score', sum(diff_scores) / len(diff_scores))

        # Update proctoring stats
        self.total_violations = sum(i.violations_count for i in interviews)
        self.proctoring_alerts_count = sum(len(i.proctoring_alerts or []) for i in interviews)

        self.save()

class ProctoringAlert(models.Model):
    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]

    ALERT_TYPES = [
        ('face_not_visible', 'Face Not Visible'),
        ('multiple_faces', 'Multiple Faces Detected'),
        ('phone_detected', 'Phone Detected'),
        ('looking_away', 'Looking Away'),
        ('external_device', 'External Device'),
        ('tab_switch', 'Tab Switch'),
        ('suspicious_audio', 'Suspicious Audio'),
        ('screen_share_stopped', 'Screen Share Stopped'),
    ]

    interview = models.ForeignKey(Interview, on_delete=models.CASCADE, related_name='alerts')
    alert_type = models.CharField(max_length=30, choices=ALERT_TYPES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='medium')
    message = models.TextField()
    timestamp = models.DateTimeField(default=timezone.now)
    resolved = models.BooleanField(default=False)
    resolved_at = models.DateTimeField(null=True, blank=True)

    # Additional metadata
    confidence_score = models.FloatField(default=0)  # AI confidence score
    screenshot = models.ImageField(upload_to='proctoring_screenshots/', null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True)  # Additional AI detection data

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.interview.user.username} - {self.alert_type} ({self.severity})"

class InterviewQuestion(models.Model):
    interview = models.ForeignKey(Interview, on_delete=models.CASCADE, related_name='questions')
    question_number = models.IntegerField()
    question_text = models.TextField()
    question_type = models.CharField(max_length=20, choices=[
        ('text', 'Text Question'),
        ('coding', 'Coding Challenge'),
        ('followup', 'Follow-up Question'),
    ], default='text')

    # Answer data
    answer_text = models.TextField(null=True, blank=True)
    answer_audio = models.FileField(upload_to='answer_audio/', null=True, blank=True)
    code_solution = models.TextField(null=True, blank=True)

    # Timing data
    asked_at = models.DateTimeField(null=True, blank=True)
    answered_at = models.DateTimeField(null=True, blank=True)
    time_spent_seconds = models.IntegerField(null=True, blank=True)

    # AI Analysis
    answer_score = models.IntegerField(null=True, blank=True)  # 0-100
    feedback = models.TextField(null=True, blank=True)
    keywords_found = models.JSONField(null=True, blank=True)
    sentiment_score = models.FloatField(null=True, blank=True)  # -1 to 1

    class Meta:
        ordering = ['question_number']
        unique_together = ['interview', 'question_number']

    def __str__(self):
        return f"Q{self.question_number}: {self.question_text[:50]}..."

class SystemCheck(models.Model):
    CHECK_TYPES = [
        ('camera', 'Camera'),
        ('microphone', 'Microphone'),
        ('speakers', 'Speakers'),
        ('internet', 'Internet Connection'),
        ('browser', 'Browser Compatibility'),
        ('permissions', 'Permissions'),
    ]

    interview = models.ForeignKey(Interview, on_delete=models.CASCADE, related_name='system_checks')
    check_type = models.CharField(max_length=20, choices=CHECK_TYPES)
    passed = models.BooleanField(default=False)
    checked_at = models.DateTimeField(default=timezone.now)
    error_message = models.TextField(null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True)  # Additional check data

    class Meta:
        ordering = ['checked_at']

    def __str__(self):
        return f"{self.interview.user.username} - {self.check_type}: {'Pass' if self.passed else 'Fail'}"


# ================= AI INTERVIEW PLATFORM MODELS =================

class FaceRecognition(models.Model):
    """Store face embeddings for candidate identity verification"""
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='face_recognition')
    
    # Face embedding vector (normalized)
    face_embedding = models.BinaryField(help_text="Face feature vector from face-api/FaceNet")
    face_embedding_version = models.CharField(max_length=20, default='facenet_v1')
    
    # Reference image for visual verification
    reference_image = models.ImageField(upload_to='face_references/')
    
    # Enrollment details
    enrolled_at = models.DateTimeField(auto_now_add=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    verification_count = models.IntegerField(default=0)
    
    # Enrollment quality metrics
    image_quality_score = models.FloatField(null=True, blank=True)  # 0-100
    multiple_angles_verified = models.BooleanField(default=False)  # Multi-angle enrollment?
    
    class Meta:
        verbose_name = "Face Recognition Profile"
        verbose_name_plural = "Face Recognition Profiles"
    
    def __str__(self):
        return f"{self.user.username} - Face Profile"


class InterviewSession(models.Model):
    """Track detailed session information including face verification"""
    
    SESSION_STATUS = [
        ('pending', 'Pending Start'),
        ('face_verification', 'Awaiting Face Verification'),
        ('setup_checks', 'System Checks In Progress'),
        ('active', 'Interview Active'),
        ('paused', 'Paused'),
        ('completed', 'Completed'),
        ('terminated', 'Terminated'),
    ]
    
    # Core session info
    interview = models.ForeignKey(Interview, on_delete=models.CASCADE, related_name='sessions')
    session_id = models.CharField(max_length=50, unique=True)  # UUID-like identifier
    status = models.CharField(max_length=20, choices=SESSION_STATUS, default='pending')
    
    # Face verification details
    face_verified = models.BooleanField(default=False)
    face_verified_at = models.DateTimeField(null=True, blank=True)
    face_verification_confidence = models.FloatField(null=True, blank=True)  # 0-100
    face_matching_attempts = models.IntegerField(default=0)
    
    # Timeline
    created_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)  # When interview actually started
    completed_at = models.DateTimeField(null=True, blank=True)
    total_duration_seconds = models.IntegerField(null=True, blank=True)
    
    # Recording file paths
    video_file_path = models.CharField(max_length=500, null=True, blank=True)
    screen_file_path = models.CharField(max_length=500, null=True, blank=True)
    audio_file_path = models.CharField(max_length=500, null=True, blank=True)
    
    # Session quality
    connection_quality = models.CharField(max_length=10, choices=[
        ('excellent', 'Excellent'),
        ('good', 'Good'),
        ('fair', 'Fair'),
        ('poor', 'Poor'),
    ], null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['interview', 'created_at']),
            models.Index(fields=['face_verified', 'status']),
        ]
    
    def __str__(self):
        return f"Session {self.session_id[:8]}... - {self.status}"


class AnswerEvaluation(models.Model):
    """Store evaluated answer with NLP/ML scoring"""
    
    session = models.ForeignKey(InterviewSession, on_delete=models.CASCADE, related_name='answer_evaluations')
    question_number = models.IntegerField()
    question_text = models.TextField()
    
    # Candidate response
    candidate_answer = models.TextField()
    audio_file_path = models.CharField(max_length=500, null=True, blank=True)  # Audio recording
    response_time_seconds = models.IntegerField()  # Time from question asked to response started
    response_duration_seconds = models.IntegerField()  # Total response duration
    
    # NLP/ML Evaluation Scores (0-100)
    relevance_score = models.FloatField()  # Does it answer the question?
    keyword_coverage_score = models.FloatField()  # Required keywords present?
    completeness_score = models.FloatField()  # Thorough enough?
    clarity_score = models.FloatField()  # Well-articulated?
    
    # Final scoring
    final_marks = models.IntegerField()  # 0-100 marks
    marks_percentage = models.FloatField()  # Percentage of max marks
    
    # Detailed feedback
    strengths_identified = models.JSONField(null=True, blank=True)  # List of good points
    weaknesses_identified = models.JSONField(null=True, blank=True)  # List of areas to improve
    keywords_matched = models.JSONField(null=True, blank=True)  # Which keywords were found
    keywords_missed = models.JSONField(null=True, blank=True)  # Which keywords were missing
    
    # Linguistic analysis
    word_count = models.IntegerField()
    filler_words_count = models.IntegerField(default=0)  # "um", "uh", "like", etc.
    confidence_indicators = models.JSONField(null=True, blank=True)  # Confident language detected?
    
    # Timestamp
    evaluated_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['question_number']
        unique_together = ['session', 'question_number']
        indexes = [
            models.Index(fields=['session', 'question_number']),
        ]
    
    def __str__(self):
        return f"Q{self.question_number}: {self.final_marks} marks"


class ProctoringEvent(models.Model):
    """Log every suspicious event during interview"""
    
    EVENT_TYPES = [
        ('multiple_faces', 'Multiple Faces Detected'),
        ('no_face', 'Face Disappeared'),
        ('looking_away', 'Looking Away from Camera'),
        ('phone_detected', 'Phone/Device Detected'),
        ('suspicious_hand_movement', 'Suspicious Hand Movement'),
        ('background_speech', 'Background Speech Detected'),
        ('background_noise', 'Unusual Background Noise'),
        ('tab_switch', 'Browser Tab Switched'),
        ('copy_paste_attempt', 'Copy/Paste Activity Detected'),
        ('window_unfocused', 'Window Lost Focus'),
        ('external_device', 'External Device Connected'),
        ('loud_sound', 'Sudden Loud Sound'),
        ('head_missing', 'Head Missing from Frame'),
        ('suspicious_keywords', 'Suspicious Keywords Detected'),
    ]
    
    SEVERITY_LEVELS = [
        ('info', 'Informational'),
        ('warning', 'Warning'),
        ('critical', 'Critical'),
    ]
    
    session = models.ForeignKey(InterviewSession, on_delete=models.CASCADE, related_name='proctoring_events')
    event_type = models.CharField(max_length=30, choices=EVENT_TYPES)
    severity = models.CharField(max_length=10, choices=SEVERITY_LEVELS)
    
    # Timing
    timestamp = models.DateTimeField(auto_now_add=True)
    duration_seconds = models.IntegerField(null=True, blank=True)  # How long did event last?
    
    # Details
    description = models.TextField()
    metadata = models.JSONField(null=True, blank=True)  # Additional event data (face count, audio level, etc.)
    
    # Evidence
    screenshot_path = models.CharField(max_length=500, null=True, blank=True)  # Frame capture
    audio_clip_path = models.CharField(max_length=500, null=True, blank=True)  # Audio sample
    
    # Response
    warning_issued = models.BooleanField(default=False)
    alert_shown = models.BooleanField(default=False)
    voice_alert_played = models.BooleanField(default=False)
    
    # Resolution
    action_taken = models.CharField(max_length=50, null=True, blank=True, choices=[
        ('warning_displayed', 'Warning Displayed'),
        ('audio_alert', 'Audio Alert Played'),
        ('session_paused', 'Session Paused'),
        ('session_terminated', 'Session Terminated'),
        ('logged_only', 'Only Logged'),
    ])
    resolved = models.BooleanField(default=False)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['session', 'timestamp']),
            models.Index(fields=['severity']),
        ]
    
    def __str__(self):
        return f"{self.event_type} - {self.severity}"


class QuestionTemplate(models.Model):
    """Store question templates with expected answers and scoring criteria"""
    
    DIFFICULTY_LEVELS = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('hard', 'Hard'),
        ('expert', 'Expert'),
    ]
    
    INTERVIEW_TYPES = [
        ('technical', 'Technical'),
        ('behavioral', 'Behavioral'),
        ('communication', 'Communication'),
        ('system_design', 'System Design'),
    ]
    
    interview_type = models.CharField(max_length=20, choices=INTERVIEW_TYPES)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_LEVELS)
    
    # Question content
    question_text = models.TextField()
    short_description = models.CharField(max_length=200, null=True, blank=True)
    
    # Expected answer guidance
    expected_answer = models.TextField(help_text="Model answer or key points to look for")
    expected_answer_keywords = models.JSONField(default=list, help_text="Required keywords/concepts")
    nice_to_have_keywords = models.JSONField(default=list, help_text="Optional keywords for bonus points")
    expected_answer_length_words = models.IntegerField(null=True, blank=True)
    
    # Scoring rubric
    scoring_rubric = models.JSONField(help_text='Scoring rubric example: { "excellent": "86-100", "good": "71-85", "fair": "51-70", "poor": "0-50" }')
    
    # Metadata
    topic = models.CharField(max_length=100, null=True, blank=True)  # e.g., "Sorting Algorithms"
    tags = models.JSONField(default=list)  # For filtering: ["recursion", "arrays", "complexity"]
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['interview_type', 'difficulty']
        indexes = [
            models.Index(fields=['interview_type', 'difficulty']),
        ]
    
    def __str__(self):
        return f"[{self.interview_type.upper()}] {self.question_text[:60]}..."


class EvaluationReport(models.Model):
    """Final comprehensive evaluation report for an interview session"""
    
    RECOMMENDATIONS = [
        ('strong_hire', 'Strong Hire'),
        ('hire', 'Hire'),
        ('lean_hire', 'Lean Hire'),
        ('no_hire', 'No Hire'),
    ]
    
    session = models.OneToOneField(InterviewSession, on_delete=models.CASCADE, related_name='evaluation_report')
    
    # Overall metrics
    total_score = models.IntegerField()  # Aggregate 0-100
    recommendation = models.CharField(max_length=20, choices=RECOMMENDATIONS)
    percentile = models.IntegerField(null=True, blank=True)  # How does candidate rank? (0-100)
    
    # Performance breakdown
    average_relevance = models.FloatField()
    average_completeness = models.FloatField()
    average_clarity = models.FloatField()
    keywords_coverage_percentage = models.FloatField()
    
    # Qualitative feedback
    strengths = models.JSONField()  # List of identified strengths
    weaknesses = models.JSONField()  # List of identified weaknesses
    summary_feedback = models.TextField()
    improvement_suggestions = models.JSONField()  # Actionable suggestions
    
    # Behavioral analysis
    communication_clarity_score = models.FloatField()  # 0-100
    confidence_level = models.CharField(max_length=20, choices=[
        ('very_low', 'Very Low'),
        ('low', 'Low'),
        ('moderate', 'Moderate'),
        ('high', 'High'),
        ('very_high', 'Very High'),
    ])
    engagement_score = models.FloatField()  # 0-100
    filler_words_frequency = models.CharField(max_length=20, choices=[
        ('none', 'None'),
        ('minimal', 'Minimal'),
        ('moderate', 'Moderate'),
        ('frequent', 'Frequent'),
    ])
    
    # Proctoring summary
    total_violations = models.IntegerField(default=0)
    violation_severity_breakdown = models.JSONField()  # {info: 5, warning: 2, critical: 0}
    integrity_flagged = models.BooleanField(default=False)  # Overall integrity concern?
    
    # Timing analysis
    average_response_time_seconds = models.FloatField()
    total_speaking_time_seconds = models.IntegerField()
    time_distribution = models.JSONField(null=True, blank=True)  # Per-question timing
    
    # Report metadata
    generated_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    report_version = models.IntegerField(default=1)  # If re-evaluated
    
    class Meta:
        ordering = ['-generated_at']
    
    def __str__(self):
        return f"Report for {self.session.interview.user.username} - {self.recommendation}"


class ScheduledInterview(models.Model):
    """Model for scheduling future interview practice sessions"""
    
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('missed', 'Missed'),
    ]
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='scheduled_interviews')
    title = models.CharField(max_length=200)
    interview_type = models.CharField(max_length=20, choices=Interview.INTERVIEW_TYPES)
    difficulty = models.CharField(max_length=20, choices=Interview.DIFFICULTY_LEVELS)
    job_role = models.CharField(max_length=100, default='Software Engineer')
    domain = models.CharField(max_length=100, null=True, blank=True)
    
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    duration_minutes = models.IntegerField(default=30)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    
    # Reminder settings
    reminder_enabled = models.BooleanField(default=True)
    reminder_minutes_before = models.IntegerField(default=15)  # Remind 15 minutes before
    reminder_sent = models.BooleanField(default=False)
    
    # Notes and description
    description = models.TextField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    
    # Link to actual interview if completed
    completed_interview = models.ForeignKey(Interview, on_delete=models.SET_NULL, null=True, blank=True, related_name='scheduled_from')
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['scheduled_date', 'scheduled_time']
        indexes = [
            models.Index(fields=['user', 'scheduled_date']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.title} on {self.scheduled_date} at {self.scheduled_time}"
    
    @property
    def is_past_due(self):
        """Check if the scheduled time has passed"""
        from datetime import datetime, date, time
        scheduled_datetime = datetime.combine(self.scheduled_date, self.scheduled_time)
        return scheduled_datetime < datetime.now() and self.status == 'scheduled'


class PreviousYearQuestion(models.Model):
    """Question bank for previous year interview questions"""

    QUESTION_TYPES = [
        ('text', 'Text'),
        ('coding', 'Coding'),
        ('system_design', 'System Design'),
    ]

    company = models.CharField(max_length=120)
    role = models.CharField(max_length=120)
    topic = models.CharField(max_length=120)
    difficulty = models.CharField(max_length=20, choices=Interview.DIFFICULTY_LEVELS)
    year = models.IntegerField()
    question_text = models.TextField()
    question_type = models.CharField(max_length=20, choices=QUESTION_TYPES, default='text')
    tags = models.JSONField(null=True, blank=True)
    sample_answer = models.TextField(null=True, blank=True)
    time_limit_minutes = models.IntegerField(default=30)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-year', 'company', 'role']
        indexes = [
            models.Index(fields=['company', 'year']),
            models.Index(fields=['role', 'difficulty']),
            models.Index(fields=['topic']),
        ]

    def __str__(self):
        return f"{self.company} - {self.role} ({self.year})"


class PreviousYearAttempt(models.Model):
    """User attempts for previous year questions"""

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='previous_year_attempts')
    question = models.ForeignKey(PreviousYearQuestion, on_delete=models.CASCADE, related_name='attempts')
    answer_text = models.TextField(null=True, blank=True)
    code_solution = models.TextField(null=True, blank=True)
    time_taken_seconds = models.IntegerField(null=True, blank=True)
    attempted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-attempted_at']

    def __str__(self):
        return f"{self.user.username} - {self.question.company} ({self.question.year})"


class UserRecentActivity(models.Model):
    """Stores the latest dashboard activity per user for quick redirection."""

    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='recent_activity')
    label = models.CharField(max_length=120)
    details = models.CharField(max_length=255, null=True, blank=True)
    route = models.CharField(max_length=255)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.user.username} recent: {self.label}"


# ================= STRUCTURED LEARNING HUB - DOMAIN CATEGORY =================

class CourseDomain(models.Model):
    """Domain categories for courses (Web Dev, Data Structures, etc.)"""
    
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=100, help_text="FontAwesome icon class or emoji")
    color = models.CharField(max_length=20, default="#6366f1", help_text="Hex color for the domain")
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order', 'name']
    
    def __str__(self):
        return self.name


class Course(models.Model):
    """Course library for interview preparation"""

    title = models.CharField(max_length=200)
    role = models.CharField(max_length=120)
    topic = models.CharField(max_length=120)
    difficulty = models.CharField(max_length=20, choices=Interview.DIFFICULTY_LEVELS)
    description = models.TextField()
    duration_hours = models.IntegerField(default=8)
    lesson_count = models.IntegerField(default=10)
    concept_count = models.IntegerField(default=0, help_text='Number of concepts in this course')
    rating = models.FloatField(default=4.5, help_text='Course rating (0-5)')
    tags = models.JSONField(null=True, blank=True)
    domain = models.ForeignKey(CourseDomain, on_delete=models.SET_NULL, null=True, blank=True, related_name='courses')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['title']
        indexes = [
            models.Index(fields=['role', 'difficulty']),
            models.Index(fields=['topic']),
            models.Index(fields=['domain']),
        ]

    def __str__(self):
        return f"{self.title}"


class CourseEnrollment(models.Model):
    """Track user enrollment and progress in courses"""

    STATUS_CHOICES = [
        ('enrolled', 'Enrolled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='course_enrollments')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='enrolled')
    progress_percent = models.IntegerField(default=0)
    practice_tasks_completed = models.IntegerField(default=0)
    last_lesson = models.CharField(max_length=200, null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ['user', 'course']
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', 'status']),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.course.title}"


class PreferredCourse(models.Model):
    """Track user's preferred/wishlist courses"""

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='preferred_courses')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='preferred_by_users')
    added_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'course']
        ordering = ['-added_at']
        indexes = [
            models.Index(fields=['user', 'added_at']),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.course.title} (Preferred)"


class Job(models.Model):
    """
    Represents a job opportunity listing
    """
    EXPERIENCE_LEVELS = [
        ('entry', 'Entry Level (0-2 years)'),
        ('mid', 'Mid Level (2-5 years)'),
        ('senior', 'Senior Level (5-10 years)'),
        ('lead', 'Lead/Principal (10+ years)'),
    ]

    JOB_TYPES = [
        ('full_time', 'Full Time'),
        ('part_time', 'Part Time'),
        ('contract', 'Contract'),
        ('internship', 'Internship'),
    ]

    WORK_MODES = [
        ('remote', 'Remote'),
        ('onsite', 'On-site'),
        ('hybrid', 'Hybrid'),
    ]

    title = models.CharField(max_length=200)
    company = models.CharField(max_length=200)
    company_logo = models.URLField(null=True, blank=True)
    location = models.CharField(max_length=200)
    work_mode = models.CharField(max_length=20, choices=WORK_MODES, default='onsite')
    job_type = models.CharField(max_length=20, choices=JOB_TYPES, default='full_time')
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_LEVELS, default='entry')
    role = models.CharField(max_length=100)  # e.g., Frontend Developer, Data Scientist
    description = models.TextField()
    requirements = models.TextField()
    skills_required = models.JSONField(default=list)  # List of skills like ["Python", "Django"]
    salary_range = models.CharField(max_length=100, null=True, blank=True)
    application_deadline = models.DateTimeField(null=True, blank=True)
    posted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    # Metadata
    views_count = models.IntegerField(default=0)
    applications_count = models.IntegerField(default=0)

    class Meta:
        ordering = ['-posted_at']
        indexes = [
            models.Index(fields=['role', 'experience_level']),
            models.Index(fields=['company', 'is_active']),
            models.Index(fields=['-posted_at']),
        ]

    def __str__(self):
        return f"{self.title} at {self.company}"


class JobApplication(models.Model):
    """
    Represents a user's job application
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('reviewing', 'Under Review'),
        ('shortlisted', 'Shortlisted'),
        ('interview', 'Interview Scheduled'),
        ('offered', 'Offer Received'),
        ('rejected', 'Rejected'),
        ('withdrawn', 'Withdrawn'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='job_applications')
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='applications')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    cover_letter = models.TextField(null=True, blank=True)
    resume_url = models.URLField(null=True, blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Notes from recruiter or system
    notes = models.TextField(null=True, blank=True)

    class Meta:
        unique_together = ['user', 'job']
        ordering = ['-applied_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['job', 'status']),
        ]

    def __str__(self):
        return f"{self.user.username} applied to {self.job.title}"



# ================= STRUCTURED LEARNING HUB MODELS =================

class CourseVideo(models.Model):
    """Video content for learning"""
    
    title = models.CharField(max_length=300)
    description = models.TextField()
    video_url = models.URLField()  # YouTube or internal video URL
    duration_minutes = models.IntegerField()  # Minutes
    thumbnail_url = models.URLField(null=True, blank=True)
    
    # Video metadata
    transcript = models.TextField(null=True, blank=True)
    key_topics = models.JSONField(default=list)  # ["Arrays", "Sorting"]
    difficulty = models.CharField(max_length=20, choices=Interview.DIFFICULTY_LEVELS, default='beginner')
    
    # Tracking
    views_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['difficulty']),
            models.Index(fields=['-views_count']),
        ]
    
    def __str__(self):
        return f"{self.title} ({self.duration_minutes} min)"


class TheoryConcept(models.Model):
    """Theory/concept explanations"""
    
    title = models.CharField(max_length=300)
    description = models.TextField()
    detailed_explanation = models.TextField()
    
    # Concept metadata
    domain = models.CharField(max_length=100)  # e.g., "Data Structures", "Algorithms"
    topic = models.CharField(max_length=200)  # e.g., "Arrays", "Sorting Algorithms"
    difficulty = models.CharField(max_length=20, choices=Interview.DIFFICULTY_LEVELS, default='beginner')
    
    # Learning materials
    code_example = models.TextField(null=True, blank=True)
    visual_diagram_url = models.URLField(null=True, blank=True)
    real_world_examples = models.JSONField(default=list)  # ["Database indexing", "File systems"]
    
    # Related concepts
    prerequisites = models.JSONField(default=list)  # Concepts to learn first
    related_concepts = models.JSONField(default=list)  # Related concept titles
    
    # Tracking
    importance_score = models.IntegerField(default=5, help_text="1-10 importance for interviews")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['domain', 'topic', 'title']
        indexes = [
            models.Index(fields=['domain', 'difficulty']),
            models.Index(fields=['topic']),
        ]
    
    def __str__(self):
        return f"{self.title} ({self.domain})"


class CourseMaterial(models.Model):
    """Link videos and concepts to courses"""
    
    MATERIAL_TYPES = [
        ('video', 'Video'),
        ('concept', 'Concept'),
    ]
    
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='materials')
    material_type = models.CharField(max_length=20, choices=MATERIAL_TYPES)
    
    # Either video or concept
    video = models.ForeignKey(CourseVideo, on_delete=models.CASCADE, null=True, blank=True)
    concept = models.ForeignKey(TheoryConcept, on_delete=models.CASCADE, null=True, blank=True)
    
    # Ordering
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']
        unique_together = ['course', 'material_type', 'video', 'concept']
    
    def __str__(self):
        if self.material_type == 'video':
            return f"{self.course.title} - Video: {self.video.title}"
        else:
            return f"{self.course.title} - Concept: {self.concept.title}"


class CourseLessonProgress(models.Model):
    """Track progress through course materials"""
    
    enrollment = models.ForeignKey(CourseEnrollment, on_delete=models.CASCADE, related_name='material_progress')
    material = models.ForeignKey(CourseMaterial, on_delete=models.CASCADE)
    
    # Progress tracking
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    time_spent_seconds = models.IntegerField(default=0)
    last_viewed_at = models.DateTimeField(auto_now=True)
    
    # For videos
    video_progress_percent = models.IntegerField(default=0)  # 0-100%
    
    class Meta:
        unique_together = ['enrollment', 'material']
        ordering = ['material__order']
    
    def __str__(self):
        return f"{self.enrollment.user.username} - {self.material}"


class CoursePracticeTaskSubmission(models.Model):
    """Persist practice-task completion for course materials."""

    enrollment = models.ForeignKey(
        CourseEnrollment,
        on_delete=models.CASCADE,
        related_name='practice_task_submissions'
    )
    material = models.ForeignKey(
        CourseMaterial,
        on_delete=models.CASCADE,
        related_name='practice_task_submissions'
    )
    submission_data = models.JSONField(default=dict, blank=True)
    completed_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['enrollment', 'material']
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.enrollment.user.username} - Practice for {self.material}"


# ================= QUIZ MODULE MODELS =================

class Quiz(models.Model):
    """Quiz model for course assessments."""

    DURATION_CHOICES = [
        (10, '10 minutes'),
        (15, '15 minutes'),
        (20, '20 minutes'),
        (30, '30 minutes'),
        (45, '45 minutes'),
        (60, '1 hour'),
    ]

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='quizzes')
    title = models.CharField(max_length=200)
    description = models.TextField(null=True, blank=True)
    duration_minutes = models.IntegerField(choices=DURATION_CHOICES, default=15, help_text='Quiz duration in minutes')
    total_questions = models.IntegerField(default=0)
    passing_score = models.IntegerField(default=50, help_text='Minimum percentage to pass')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.course.title})"


class Question(models.Model):
    """Question model for quiz."""

    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]

    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='medium')
    order = models.IntegerField(default=0)
    explanation = models.TextField(null=True, blank=True, help_text='Explanation after quiz completion')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"Q{self.order + 1}: {self.question_text[:50]}..."


class Option(models.Model):
    """Option model for quiz question."""

    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    option_text = models.TextField()
    is_correct = models.BooleanField(default=False)
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.option_text[:30]}{' (correct)' if self.is_correct else ''}"


class UserAnswer(models.Model):
    """Store user's answers to quiz questions."""

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='quiz_answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='user_answers')
    selected_option = models.ForeignKey(Option, on_delete=models.SET_NULL, null=True, blank=True, related_name='user_selections')
    is_correct = models.BooleanField(default=False)
    answered_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'question')
        ordering = ['answered_at']

    def __str__(self):
        return f"{self.user.username} - Q{self.question.order + 1}"


class QuizResult(models.Model):
    """Store quiz submission results."""

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='quiz_results')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='results')
    total_questions = models.IntegerField()
    correct_answers = models.IntegerField()
    wrong_answers = models.IntegerField()
    unanswered = models.IntegerField(default=0)
    score_percentage = models.FloatField()
    passed = models.BooleanField(default=False)
    submitted_at = models.DateTimeField(auto_now_add=True)
    time_taken_seconds = models.IntegerField(default=0)

    class Meta:
        ordering = ['-submitted_at']
        unique_together = ('user', 'quiz', 'submitted_at')

    def __str__(self):
        return f"{self.user.username} - {self.quiz.title} - {self.score_percentage}%"


# Enhanced Profile Models

class Resume(models.Model):
    """
    Model to store user resume data
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='resumes')
    resume_data = models.TextField()  # Store JSON data
    template = models.CharField(max_length=50, default='Classic')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"Resume for {self.user.username} - {self.template} (Updated: {self.updated_at.strftime('%Y-%m-%d')})"

class UserProfile(models.Model):
    """
    Extended profile information for users
    """
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='enhanced_profile')
    phone = models.CharField(max_length=20, null=True, blank=True)
    location = models.CharField(max_length=200, null=True, blank=True)
    college = models.CharField(max_length=200, null=True, blank=True)
    about = models.TextField(null=True, blank=True)
    
    # Profile images - support both file uploads and URLs
    profile_image = models.ImageField(upload_to='avatars/', null=True, blank=True)
    banner_image = models.ImageField(upload_to='banners/', null=True, blank=True)
    
    # Statistics
    rank = models.IntegerField(default=0)
    total_points = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    max_streak = models.IntegerField(default=0)
    
    # Social Links
    linkedin = models.URLField(null=True, blank=True)
    github = models.URLField(null=True, blank=True)
    twitter = models.URLField(null=True, blank=True)
    instagram = models.URLField(null=True, blank=True)
    website = models.URLField(null=True, blank=True)
    codeforces = models.URLField(null=True, blank=True)
    codechef = models.URLField(null=True, blank=True)
    leetcode = models.URLField(null=True, blank=True)
    hackerrank = models.URLField(null=True, blank=True)
    geeksforgeeks = models.URLField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Profile: {self.user.username}"


class Education(models.Model):
    """
    Education details for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='education')
    school = models.CharField(max_length=200)
    degree = models.CharField(max_length=100)
    field = models.CharField(max_length=100)
    start_date = models.CharField(max_length=50)
    end_date = models.CharField(max_length=50)
    grade = models.CharField(max_length=50, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    skills = models.JSONField(default=list, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.degree} at {self.school}"


class Experience(models.Model):
    """
    Work experience for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='experience')
    role = models.CharField(max_length=200)
    company = models.CharField(max_length=200)
    start_date = models.CharField(max_length=50)
    end_date = models.CharField(max_length=50, null=True, blank=True)
    current = models.BooleanField(default=False)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.role} at {self.company}"


class Project(models.Model):
    """
    Project portfolio for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    link = models.URLField(null=True, blank=True)
    technologies = models.JSONField(default=list, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Certificate(models.Model):
    """
    Certifications earned by a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='certificates')
    title = models.CharField(max_length=200)
    issuer = models.CharField(max_length=200)
    date = models.CharField(max_length=50)
    credential_id = models.CharField(max_length=100, null=True, blank=True)
    link = models.URLField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Achievement(models.Model):
    """
    Achievements and awards for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='achievements')
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Skill(models.Model):
    """
    Skills for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='skills')
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return f"{self.user.username} - {self.name}"


class Responsibility(models.Model):
    """
    Responsibilities and roles for a user
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='responsibilities')
    title = models.CharField(max_length=200)
    organization = models.CharField(max_length=200)
    description = models.TextField()
    start_date = models.CharField(max_length=50)
    end_date = models.CharField(max_length=50, null=True, blank=True)
    current = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.title} at {self.organization}"


class ResumeFile(models.Model):
    """
    Resume files uploaded by users
    """
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='resume_file')
    file = models.FileField(upload_to='resumes/', null=True, blank=True)
    original_filename = models.CharField(max_length=255, blank=True, default='')
    file_size = models.IntegerField(default=0)  # in bytes
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username} - Resume File"


class ProfileAttachment(models.Model):
    """
    User attachments for profile (AI insights, reports, etc.)
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='profile_attachments')
    file = models.FileField(upload_to='attachments/', null=True, blank=True)
    original_filename = models.CharField(max_length=255, blank=True, default='')
    file_size = models.IntegerField(default=0)
    attachment_type = models.CharField(max_length=50, default='general')
    is_deleted = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-uploaded_at']
        indexes = [
            models.Index(fields=['user', '-uploaded_at']),
            models.Index(fields=['user', 'is_deleted']),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.original_filename or 'Attachment'}"


class DailyVisit(models.Model):
    """
    Track daily visits for streak calculation
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='daily_visits')
    date = models.DateField()
    visited_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['user', '-date']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.date}"


class UserStreak(models.Model):
    """
    Track user streaks (current and longest)
    Similar to GitHub contributions
    """
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='streak')
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    total_days = models.IntegerField(default=0)  # Total unique visiting days
    last_visited = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-current_streak', '-longest_streak']
        indexes = [
            models.Index(fields=['-current_streak']),
            models.Index(fields=['user']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - Current: {self.current_streak}, Longest: {self.longest_streak}"


class ResumeDraft(models.Model):
    """
    Store permanent resume drafts with version history
    Each save creates/updates a draft with editable history
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='resume_drafts')
    title = models.CharField(max_length=200, default='Untitled Resume')
    resume_data = models.JSONField()  # Store complete resume data as JSON
    template = models.CharField(max_length=50, default='classic')
    is_active = models.BooleanField(default=True)  # Mark if this is current working draft
    version = models.IntegerField(default=1)  # Version number for tracking
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', '-updated_at']),
            models.Index(fields=['user', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.title} (v{self.version})"
    
    def save(self, *args, **kwargs):
        # Auto-increment version on update
        if self.pk:
            old_version = ResumeDraft.objects.get(pk=self.pk).version
            self.version = old_version + 1
        super().save(*args, **kwargs)


class CoverLetterDraft(models.Model):
    """
    Store permanent cover letter drafts with version history
    Each save creates/updates a draft with editable history
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='cover_letter_drafts')
    title = models.CharField(max_length=200, default='Untitled Cover Letter')
    cover_letter_data = models.JSONField()  # Store complete cover letter data as JSON
    
    # Nested data for skills and achievements
    # Structure: {
    #   "personalInfo": {...},
    #   "jobInfo": {...},
    #   "content": {
    #     "introduction": "...",
    #     "body": "...",
    #     "skills": [...],
    #     "achievements": [...],
    #     "closing": "..."
    #   }
    # }
    
    is_active = models.BooleanField(default=True)  # Mark if this is current working draft
    version = models.IntegerField(default=1)  # Version number for tracking
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', '-updated_at']),
            models.Index(fields=['user', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.title} (v{self.version})"
    

    def save(self, *args, **kwargs):
        # Auto-increment version on update
        if self.pk:
            old_version = CoverLetterDraft.objects.get(pk=self.pk).version
            self.version = old_version + 1
        super().save(*args, **kwargs)


# ================= RECRUITER DASHBOARD MODELS =================


class RecruiterProfile(models.Model):
    """
    Recruiter profile linked to CustomUser (role='recruiter')
    """
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='recruiter_profile')
    company = models.ForeignKey('CompanyProfile', on_delete=models.CASCADE, related_name='recruiters')
    position = models.CharField(max_length=200, help_text="Job title at company")
    experience_years = models.IntegerField(null=True, blank=True)
    hiring_budget = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    max_positions_open = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.position} at {self.company.name}"


class CompanyProfile(models.Model):
    """
    Company profile for recruiters
    """
    name = models.CharField(max_length=200, unique=True)
    logo = models.ImageField(upload_to='company_logos/', null=True, blank=True)
    website = models.URLField(null=True, blank=True)
    industry = models.CharField(max_length=100, help_text="e.g., Tech, Finance, Healthcare")
    company_size = models.CharField(
        max_length=20, 
        choices=[
            ('1-10', '1-10 employees'),
            ('11-50', '11-50 employees'),
            ('51-200', '51-200 employees'),
            ('201-500', '201-500 employees'),
            ('500+', '500+ employees')
        ]
    )
    location = models.CharField(max_length=200)
    description = models.TextField(max_length=1000)
    linkedin_page = models.URLField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class CandidateShortlist(models.Model):
    """
    Shortlisted candidates by recruiter
    """
    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='shortlists_created')
    candidate = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='shortlists_received')
    company = models.ForeignKey(CompanyProfile, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)
    priority = models.CharField(
        max_length=20,
        choices=[('high', 'High'), ('medium', 'Medium'), ('low', 'Low')],
        default='medium'
    )
    shortlisted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['recruiter', 'candidate']
        ordering = ['-shortlisted_at']

    def __str__(self):
        return f"{self.recruiter.username} shortlisted {self.candidate.username}"


class HiringPipelineStage(models.Model):
    """
    Hiring pipeline stages for job applications
    """
    PIPELINE_CHOICES = [
        ('sourced', 'Sourced'),
        ('applied', 'Applied'),
        ('screening', 'Screening'),
        ('phone_screen', 'Phone Screen'),
        ('technical_interview', 'Technical Interview'),
        ('behavioral_interview', 'Behavioral Interview'),
        ('final_round', 'Final Round'),
        ('offer', 'Offer'),
        ('hired', 'Hired'),
        ('rejected', 'Rejected')
    ]

    job_application = models.ForeignKey('JobApplication', on_delete=models.CASCADE, related_name='pipeline_stages')
    stage = models.CharField(max_length=30, choices=PIPELINE_CHOICES, default='applied')
    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='pipeline_updates')
    notes = models.TextField(blank=True)
    moved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['moved_at']

    def __str__(self):
        return f"{self.job_application.job.title} - {self.stage}"


class RecruiterActivityLog(models.Model):
    """
    Track recruiter actions for analytics
    """
    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='activity_logs')
    action = models.CharField(max_length=100)  # 'view_candidate', 'shortlist', 'schedule_interview'
    target_type = models.CharField(max_length=50)  # 'candidate', 'interview', 'job_app'
    target_id = models.IntegerField()
    details = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']
        indexes = [models.Index(fields=['recruiter', '-timestamp'])]

    def __str__(self):
        return f"{self.recruiter.username} - {self.action} ({self.timestamp})"



class Message(models.Model):
    """
    Individual messages in recruiter-candidate conversations (recruiter-only)
    """
    thread = models.ForeignKey('MessagingThread', on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='sent_recruiter_messages')
    content = models.TextField()
    is_read = models.BooleanField(default=False)
    sent_at = models.DateTimeField(auto_now_add=True)
    attachments = models.JSONField(default=list, blank=True)  # File URLs

    class Meta:
        ordering = ['sent_at']

    def __str__(self):
        return f"{self.sender.username} in {self.thread.subject[:30]}: {self.content[:50]}"


class InterviewSchedule(models.Model):
    """
    Recruiter-scheduled interviews with candidates (recruiter-only)
    """
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('rescheduled', 'Rescheduled'),
    ]

    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='recruiter_interview_schedules')
    candidate = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='received_interview_schedules')
    job_application = models.ForeignKey(JobApplication, on_delete=models.CASCADE, related_name='interview_schedules', null=True, blank=True)
    interview_type = models.CharField(max_length=20, choices=Interview.INTERVIEW_TYPES)
    title = models.CharField(max_length=200, default='Technical Interview')
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    duration_minutes = models.IntegerField(default=60)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    notes = models.TextField(blank=True)
    calendar_event_id = models.CharField(max_length=100, blank=True)  # Google Calendar/Outlook ID
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['scheduled_date', 'scheduled_time']

    def __str__(self):
        return f"{self.recruiter.username} → {self.candidate.username}: {self.title} on {self.scheduled_date}"


class JobViewLog(models.Model):
    """
    Track recruiter views of job applications/candidates for analytics
    """
    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='job_view_logs')
    job_application = models.ForeignKey(JobApplication, on_delete=models.CASCADE, related_name='view_logs')
    viewed_at = models.DateTimeField(auto_now_add=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    notes = models.TextField(blank=True)  # Quick notes during view

    class Meta:
        ordering = ['-viewed_at']
        indexes = [models.Index(fields=['recruiter', '-viewed_at'])]

    def __str__(self):
        return f"{self.recruiter.username} viewed {self.job_application.job.title}"


class MessagingThread(models.Model):
    """
    Messaging between recruiter and candidate
    """
    recruiter = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='msg_threads_as_recruiter')
    candidate = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='msg_threads_as_candidate')
    subject = models.CharField(max_length=300)
    company = models.ForeignKey(CompanyProfile, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_message_from = models.CharField(max_length=20, choices=[('recruiter', 'Recruiter'), ('candidate', 'Candidate')])

    class Meta:
        unique_together = ['recruiter', 'candidate']
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.recruiter.username} ↔ {self.candidate.username}: {self.subject[:50]}"

