from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    CustomUser,
    UserProfile,
    Education,
    Experience,
    Project,
    Certificate,
    Achievement,
    Skill,
    Responsibility,
    ResumeFile,
    Interview,
    InterviewAnalytics,
    ProctoringAlert,
    InterviewQuestion,
    SystemCheck,
    ResumeDraft,
    CoverLetterDraft,
)

# Register CustomUser with default UserAdmin
admin.site.register(CustomUser, UserAdmin)

# Profile-related models
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'location', 'college', 'rank', 'streak', 'total_points']
    search_fields = ['user__username', 'user__email', 'location', 'college']
    list_filter = ['rank', 'created_at']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ['user', 'school', 'degree', 'field', 'start_date', 'end_date']
    search_fields = ['user__username', 'school', 'degree']
    list_filter = ['degree', 'created_at']
    readonly_fields = ['created_at']

@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ['user', 'role', 'company', 'start_date', 'end_date', 'current']
    search_fields = ['user__username', 'role', 'company']
    list_filter = ['current', 'created_at']
    readonly_fields = ['created_at']

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'link', 'created_at']
    search_fields = ['user__username', 'title']
    list_filter = ['created_at']
    readonly_fields = ['created_at']

@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'issuer', 'date', 'credential_id']
    search_fields = ['user__username', 'title', 'issuer']
    list_filter = ['created_at']
    readonly_fields = ['created_at']

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'date', 'created_at']
    search_fields = ['user__username', 'title']
    list_filter = ['created_at']
    readonly_fields = ['created_at']

@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['user', 'name', 'created_at']
    search_fields = ['user__username', 'name']
    list_filter = ['created_at']
    readonly_fields = ['created_at']

@admin.register(Responsibility)
class ResponsibilityAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'organization', 'start_date', 'end_date', 'current']
    search_fields = ['user__username', 'title', 'organization']
    list_filter = ['current', 'created_at']
    readonly_fields = ['created_at']

@admin.register(ResumeFile)
class ResumeFileAdmin(admin.ModelAdmin):
    list_display = ['user', 'original_filename', 'file_size', 'uploaded_at']
    search_fields = ['user__username', 'original_filename']
    list_filter = ['uploaded_at']
    readonly_fields = ['uploaded_at', 'updated_at']

# Interview-related models
@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = ['user', 'interview_type', 'difficulty', 'score', 'recommendation', 'created_at']
    search_fields = ['user__username', 'job_role', 'domain']
    list_filter = ['interview_type', 'difficulty', 'mode', 'recommendation', 'created_at']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(InterviewAnalytics)
class InterviewAnalyticsAdmin(admin.ModelAdmin):
    list_display = ['user', 'total_interviews', 'average_score', 'best_score', 'total_violations']
    search_fields = ['user__username']
    readonly_fields = ['updated_at']

@admin.register(ProctoringAlert)
class ProctoringAlertAdmin(admin.ModelAdmin):
    list_display = ['interview', 'alert_type', 'severity', 'timestamp', 'resolved']
    search_fields = ['interview__user__username', 'alert_type']
    list_filter = ['alert_type', 'severity', 'resolved', 'timestamp']
    readonly_fields = ['timestamp']

@admin.register(InterviewQuestion)
class InterviewQuestionAdmin(admin.ModelAdmin):
    list_display = ['interview', 'question_number', 'question_type', 'answer_score']
    search_fields = ['interview__user__username', 'question_text']
    list_filter = ['question_type', 'asked_at']
    readonly_fields = ['asked_at', 'answered_at']

@admin.register(SystemCheck)
class SystemCheckAdmin(admin.ModelAdmin):
    list_display = ['interview', 'check_type', 'passed', 'checked_at']
    search_fields = ['interview__user__username']
    list_filter = ['check_type', 'passed', 'checked_at']
    readonly_fields = ['checked_at']


# Draft-related models
@admin.register(ResumeDraft)
class ResumeDraftAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'version', 'is_active', 'updated_at']
    search_fields = ['user__username', 'title']
    list_filter = ['is_active', 'template', 'created_at', 'updated_at']
    readonly_fields = ['created_at', 'updated_at', 'version']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing existing object
            return self.readonly_fields + ['user']
        return self.readonly_fields


@admin.register(CoverLetterDraft)
class CoverLetterDraftAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'version', 'is_active', 'updated_at']
    search_fields = ['user__username', 'title']
    list_filter = ['is_active', 'created_at', 'updated_at']
    readonly_fields = ['created_at', 'updated_at', 'version']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing existing object
            return self.readonly_fields + ['user']
        return self.readonly_fields
