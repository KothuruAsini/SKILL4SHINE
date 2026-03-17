from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'confirm_password', 'role')

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"password": "Passwords do not match"})
        if not attrs['email'].endswith("@gmail.com"):
            raise serializers.ValidationError({"email": "Email must end with @gmail.com"})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


# ==================== AI INTERVIEW SERIALIZERS ====================

class FaceRecognitionSerializer(serializers.Serializer):
    """Serializer for face enrollment and verification"""
    face_embedding = serializers.CharField(help_text="Base64 encoded face embedding vector")
    reference_image = serializers.ImageField(required=False)
    enrollment = serializers.BooleanField(default=False, help_text="Is this enrollment or verification?")


class FaceVerificationSerializer(serializers.Serializer):
    """Serialize face verification request"""
    face_embedding = serializers.CharField(help_text="Base64 encoded face embedding")
    face_image = serializers.CharField(required=False, help_text="Base64 encoded face image for logging")


class InterviewSessionSerializer(serializers.Serializer):
    """Serialize interview session details"""
    session_id = serializers.CharField(read_only=True)
    interview_id = serializers.IntegerField()
    status = serializers.CharField(read_only=True)
    face_verified = serializers.BooleanField(read_only=True)
    face_verification_confidence = serializers.FloatField(read_only=True)
    started_at = serializers.DateTimeField(read_only=True)
    total_duration_seconds = serializers.IntegerField(read_only=True)


class AnswerSubmissionSerializer(serializers.Serializer):
    """Serialize candidate answer submission"""
    session_id = serializers.CharField()
    question_number = serializers.IntegerField()
    candidate_answer = serializers.CharField()
    audio_base64 = serializers.CharField(required=False, help_text="Base64 encoded audio clip")
    response_time_seconds = serializers.IntegerField(help_text="Seconds from question asked to response started")
    response_duration_seconds = serializers.IntegerField(help_text="Total response duration")


class AnswerEvaluationSerializer(serializers.Serializer):
    """Serialize evaluated answer with scores"""
    question_number = serializers.IntegerField()
    question_text = serializers.CharField()
    candidate_answer = serializers.CharField()
    relevance_score = serializers.FloatField()
    keyword_coverage_score = serializers.FloatField()
    completeness_score = serializers.FloatField()
    clarity_score = serializers.FloatField()
    final_marks = serializers.IntegerField()
    keywords_matched = serializers.ListField(child=serializers.CharField())
    keywords_missed = serializers.ListField(child=serializers.CharField())
    feedback = serializers.CharField()


class ProctoringEventLogSerializer(serializers.Serializer):
    """Serialize proctoring event for logging"""
    session_id = serializers.CharField()
    event_type = serializers.CharField()
    severity = serializers.CharField()
    description = serializers.CharField()
    metadata = serializers.JSONField(required=False)
    screenshot_base64 = serializers.CharField(required=False)


class EvaluationReportSerializer(serializers.Serializer):
    """Serialize final evaluation report"""
    total_score = serializers.IntegerField()
    recommendation = serializers.CharField()
    strengths = serializers.ListField(child=serializers.CharField())
    weaknesses = serializers.ListField(child=serializers.CharField())
    improvement_suggestions = serializers.ListField(child=serializers.CharField())
    communication_clarity_score = serializers.FloatField()
    confidence_level = serializers.CharField()
    engagement_score = serializers.FloatField()
    total_violations = serializers.IntegerField()
    average_response_time_seconds = serializers.FloatField()
    total_speaking_time_seconds = serializers.IntegerField()
