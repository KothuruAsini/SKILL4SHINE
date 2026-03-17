from django.urls import path
from . import views
from rest_framework.routers import DefaultRouter
from .streak_api_views import (
    track_visit,
    get_streak_info,
    get_monthly_calendar,
    get_year_overview,
    get_all_users_leaderboard,
)
from .api_views import (
    register_api,
    login_api,
    send_otp,
    verify_otp,
    reset_password_api,
    chat,
    contact_form_api,
    google_oauth_start,
    google_oauth_callback,
    linkedin_oauth_start,
    linkedin_oauth_callback,
)
from .interview_api_views import (
    start_interview,
    save_question_answer,
    end_interview,
    add_proctoring_alert,
    check_face_presence,
    get_interview_details,
    get_user_interview_history,
    get_questions,
    submit_interview,
    upload_media,
    add_proctoring_alert_by_id,
    get_past_interviews,
    get_past_interview_details,
)
from .profile_api_views import (
    upload_resume_api,
    add_certification_api,
    add_coding_profile_api,
    upload_profile_image,
    upload_banner_image,
)
from .resume_builder_api import (
    get_complete_profile_for_resume,
    resume_builder_api,
    list_user_resumes,
    validate_resume_completeness,
)
from .resume_draft_api import (
    save_resume_draft,
    get_resume_drafts,
    get_resume_draft,
    delete_resume_draft,
    activate_resume_draft,
    download_resume_draft_pdf,
    download_resume_draft_doc,
)
from .cover_letter_draft_api import (
    save_cover_letter_draft,
    get_cover_letter_drafts,
    get_cover_letter_draft,
    delete_cover_letter_draft,
    get_cover_letter_skills,
    get_cover_letter_achievements,
    save_cover_letter_skills,
    save_cover_letter_achievements,
)
from .scheduler_api_views import (
    create_scheduled_interview,
    get_scheduled_interviews,
    get_scheduled_interview_detail,
    update_scheduled_interview,
    delete_scheduled_interview,
    check_scheduled_interview_start,
    start_scheduled_interview,
)
from .recent_activity_api_views import (
    save_recent_activity,
    get_recent_activity,
)
from .previous_questions_api_views import (
    get_previous_year_questions,
    get_previous_year_filters,
    submit_previous_year_attempt,
    export_previous_year_questions_pdf,
)
from .score_api_views import (
    get_interview_score_summary,
    get_daily_performance,
)
from .recruiter_api_views import (
    dashboard_stats,
    candidates_list,
    candidate_profile,
    candidate_interviews,
    candidate_resumes,
    company_job_applications,
    course_progress_analytics,
    candidate_assessments,
    toggle_shortlist,
    hiring_pipeline,
    create_company_profile,
    log_activity,
    messaging_threads,
    recruiter_jobs,
    create_job,
    send_message,
    interview_schedules,
    create_interview_schedule,
    analytics_charts,
    recruiter_settings,
    recruiter_profile,
)
from .courses_api_views import (
    get_course_domains,
    get_all_courses,
    get_course_detail,
    get_all_videos,
    get_video_detail,
    get_all_concepts,
    get_concept_detail,
    get_learning_path,
)
from .my_courses_api_views import (
    get_my_courses,
    enroll_in_course,
    update_course_progress,
    enroll_in_catalog_course,
    unenroll_from_course,
    get_course_modules,
    update_module_progress,
    submit_practice_task,
)
from .lesson_api_views import (
    get_course_lessons,
    complete_lesson,
    get_lesson_resources,
    get_enrollment_progress,
)
from .preferred_courses_api_views import (
    get_preferred_courses,
    add_preferred_course,
    remove_preferred_course,
    toggle_preferred_course,
    check_preferred_course,
    get_practice_modules,
    complete_practice_task,
    get_course_assessment,
)
from .jobs_api_views import (
    get_jobs,
    get_job_filters,
    apply_to_job,
    get_my_applications,
    withdraw_application,
    get_statistics
)
from .resume_api_views import (
    resume_api_view,
    enhance_resume_content,
    parse_resume_text,
    get_all_resumes,
    get_resume_by_id,
    delete_resume,
    download_resume_pdf,
    download_resume_doc,
)
from .enhanced_profile_api_views import (
    user_profile_view,
    education_list_view,
    education_detail_view,
    experience_list_view,
    experience_detail_view,
    project_list_view,
    project_detail_view,
    certificate_list_view,
    certificate_detail_view,
    achievement_list_view,
    achievement_detail_view,
    skill_list_view,
    skill_delete_view,
)
from .profile_new_api_views import (
    get_update_profile,
    upload_avatar,
    upload_banner,
    upload_resume,
    delete_resume as delete_resume_new,
    update_social_links,
    add_skill as add_skill_new,
    remove_skill as remove_skill_new,
    add_work_experience,
    update_work_experience,
    delete_work_experience,
    add_education as add_education_new,
    update_education as update_education_new,
    delete_education as delete_education_new,
    add_certificate as add_certificate_new,
    update_certificate as update_certificate_new,
    delete_certificate as delete_certificate_new,
    add_project as add_project_new,
    update_project as update_project_new,
    delete_project as delete_project_new,
    add_achievement as add_achievement_new,
    update_achievement as update_achievement_new,
    delete_achievement as delete_achievement_new,
    add_responsibility,
    update_responsibility,
    delete_responsibility,
    list_attachments,
    upload_attachment,
    delete_attachment,
)
from .quiz_api_views import (
    QuizViewSet,
    QuestionViewSet,
    UserAnswerViewSet,
    QuizResultViewSet,
    assessment_by_course,
    quiz_by_course,
    quiz_history,
    save_quiz_history,
    quiz_history_detail,
    submit_quiz,
    quiz_result_detail,
)

from .recruiter_avatar_api import upload_recruiter_avatar
from .certifications_api_views import get_certifications

# Create router for quiz viewsets
router = DefaultRouter()
router.register(r'quiz', QuizViewSet, basename='quiz')
router.register(r'question', QuestionViewSet, basename='question')
router.register(r'user-answer', UserAnswerViewSet, basename='user-answer')
router.register(r'quiz-result', QuizResultViewSet, basename='quiz-result')

urlpatterns = [
    # Quiz by course with query param (legacy support)
    path('api/quiz/by_course/', quiz_by_course, name='quiz_by_course_query'),
] + router.urls + [
    # Template views
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('verify-otp/', views.verify_otp_view, name='verify_otp'),
    path('contact-admin/', views.contact_admin, name='contact_admin'),

    # API endpoints
    path('api/register/', register_api, name='api_register'),
    path('api/login/', login_api, name='api_login'),
    path('api/send-otp/', send_otp, name='send_otp'),
    path('api/verify-otp/', verify_otp, name='api_verify_otp'),
    path('api/reset-password/', reset_password_api, name='reset_password'),
    path('api/chat', chat, name='api_chat'),  # ⭐ Chatbot endpoint
    path('api/contact/', contact_form_api, name='contact_form_api'),

    # Quiz API endpoints
    path('api/quizzes/course/<int:course_id>/', quiz_by_course, name='quiz_by_course'),
    path('api/quizzes/assessment/<int:course_id>/', assessment_by_course, name='assessment_by_course'),
    path('api/quizzes/history/', quiz_history, name='quiz_history'),
    path('api/quizzes/history/save/', save_quiz_history, name='save_quiz_history'),
    path('api/quizzes/history/<int:history_id>/', quiz_history_detail, name='quiz_history_detail'),
    path('api/quiz/submit/', submit_quiz, name='submit_quiz'),
    path('api/quiz-result/<int:result_id>/', quiz_result_detail, name='quiz_result_detail'),

    # Social OAuth
    path('oauth/google/', google_oauth_start, name='google_oauth_start'),
    path('oauth/google/callback/', google_oauth_callback, name='google_oauth_callback'),
    path('oauth/linkedin/', linkedin_oauth_start, name='linkedin_oauth_start'),
    path('oauth/linkedin/callback/', linkedin_oauth_callback, name='linkedin_oauth_callback'),

    # Profile API endpoints
    path('api/profile/upload-resume/', upload_resume_api, name='upload_resume'),
    path('api/profile/add-certification/', add_certification_api, name='add_certification'),
    path('api/profile/add-coding-profile/', add_coding_profile_api, name='add_coding_profile'),
    path('api/profile/<int:user_id>/profile-image/', upload_profile_image, name='upload_profile_image'),
    path('api/profile/<int:user_id>/banner-image/', upload_banner_image, name='upload_banner_image'),

    # Interview API endpoints
    path('api/interview/start/', start_interview, name='start_interview'),
    path('api/interview/save-answer/', save_question_answer, name='save_question_answer'),
    path('api/interview/end/', end_interview, name='end_interview'),
    path('api/interview/<int:interview_id>/details/', get_interview_details, name='interview_details'),
    path('api/interview/<int:interview_id>/questions/', get_questions, name='get_questions'),
    path('api/interview/<int:interview_id>/submit/', submit_interview, name='submit_interview'),
    path('api/interview/<int:interview_id>/media/', upload_media, name='upload_media'),
    path('api/interview/<int:interview_id>/alert/', add_proctoring_alert_by_id, name='add_alert_by_id'),
    path('api/interview/history/<str:username>/', get_user_interview_history, name='interview_history'),
    path('api/interview/proctoring/alert/', add_proctoring_alert, name='add_proctoring_alert'),
    path('api/interview/proctoring/face-check/', check_face_presence, name='check_face_presence'),
    path('api/interview/past/', get_past_interviews, name='get_past_interviews'),
    path('api/interview/past/<int:interview_id>/', get_past_interview_details, name='get_past_interview_details'),
    
    # Scheduler API endpoints
    path('api/scheduler/create/', create_scheduled_interview, name='create_scheduled_interview'),
    path('api/scheduler/list/', get_scheduled_interviews, name='get_scheduled_interviews'),
    path('api/scheduler/<int:schedule_id>/', get_scheduled_interview_detail, name='get_scheduled_interview_detail'),
    path('api/scheduler/<int:schedule_id>/update/', update_scheduled_interview, name='update_scheduled_interview'),
    path('api/scheduler/<int:schedule_id>/delete/', delete_scheduled_interview, name='delete_scheduled_interview'),
    path('api/scheduler/<int:schedule_id>/start-check/', check_scheduled_interview_start, name='check_scheduled_interview_start'),
    path('api/scheduler/<int:schedule_id>/start/', start_scheduled_interview, name='start_scheduled_interview'),

    # Recent Activity API endpoints
    path('api/recent-activity/save/', save_recent_activity, name='save_recent_activity'),
    path('api/recent-activity/', get_recent_activity, name='get_recent_activity'),

    # Previous Year Questions API endpoints
    path('api/previous-questions/', get_previous_year_questions, name='get_previous_year_questions'),
    path('api/previous-questions/filters/', get_previous_year_filters, name='get_previous_year_filters'),
    path('api/previous-questions/attempt/', submit_previous_year_attempt, name='submit_previous_year_attempt'),
    path('api/previous-questions/export-pdf/', export_previous_year_questions_pdf, name='export_previous_year_questions_pdf'),
    
    # Interview Score API endpoints
    path('api/interview-score/summary/', get_interview_score_summary, name='get_interview_score_summary'),
    path('api/interview-score/daily-performance/', get_daily_performance, name='get_daily_performance'),


    # Structured Learning Hub API endpoints
    path('api/courses/', get_all_courses, name='get_all_courses'),
    path('api/courses/domains/', get_course_domains, name='get_course_domains'),
    path('api/courses/<int:course_id>/enroll/', enroll_in_catalog_course, name='enroll_in_catalog_course'),
    path('api/courses/<int:course_id>/detail/', get_course_detail, name='get_course_detail'),
    path('api/courses/<int:course_id>/assessment/', get_course_assessment, name='get_course_assessment'),
    path('api/courses/<int:course_id>/lessons/', get_course_lessons, name='get_course_lessons'),
    path('api/courses/<int:course_id>/modules/', get_course_modules, name='get_course_modules'),
    path('api/courses/<int:course_id>/practice/', get_practice_modules, name='get_practice_modules'),
    path('api/courses/<int:course_id>/learning-path/', get_learning_path, name='get_learning_path'),
    path('api/courses/videos/', get_all_videos, name='get_all_videos'),
    path('api/courses/videos/<int:video_id>/', get_video_detail, name='get_video_detail'),
    path('api/courses/concepts/', get_all_concepts, name='get_all_concepts'),
    path('api/courses/concepts/<int:concept_id>/', get_concept_detail, name='get_concept_detail'),
    path('api/lessons/<int:lesson_id>/complete/', complete_lesson, name='complete_lesson'),
    path('api/lessons/<int:lesson_id>/resources/', get_lesson_resources, name='get_lesson_resources'),
    path('api/modules/progress/', update_module_progress, name='update_module_progress'),
    path('api/modules/practice/submit/', submit_practice_task, name='submit_practice_task'),
    path('api/practice/<int:task_id>/complete/', complete_practice_task, name='complete_practice_task'),
    path('api/enrollments/<int:course_id>/progress/', get_enrollment_progress, name='get_enrollment_progress'),

    # My Courses API endpoints
    path('api/my-courses/', get_my_courses, name='get_my_courses'),
    path('api/my-courses/enroll/', enroll_in_course, name='enroll_in_course'),
    path('api/my-courses/<int:course_id>/unenroll/', unenroll_from_course, name='unenroll_from_course'),
    path('api/my-courses/progress/', update_course_progress, name='update_course_progress'),

    # Preferred Courses API endpoints
    path('api/preferred-courses/', get_preferred_courses, name='get_preferred_courses'),
    path('api/preferred-courses/add/', add_preferred_course, name='add_preferred_course'),
    path('api/preferred-courses/remove/', remove_preferred_course, name='remove_preferred_course'),
    path('api/preferred-courses/toggle/', toggle_preferred_course, name='toggle_preferred_course'),
    path('api/preferred-courses/check/', check_preferred_course, name='check_preferred_course'),

    # Jobs API endpoints
    path('api/jobs/', get_jobs, name='get_jobs'),
    path('api/jobs/filters/', get_job_filters, name='get_job_filters'),
    path('api/jobs/statistics/', get_statistics, name='get_statistics'),
    path('api/jobs/apply/', apply_to_job, name='apply_to_job'),
    path('api/jobs/my-applications/', get_my_applications, name='get_my_applications'),
    path('api/jobs/withdraw/', withdraw_application, name='withdraw_application'),
    
    # Resume API endpoints
    path('api/resume/<int:user_id>/', resume_api_view, name='get_resume'),
    path('api/resume/save/', resume_api_view, name='save_resume'),
    path('api/resume/enhance/', enhance_resume_content, name='enhance_resume'),
    path('api/resume/parse/', parse_resume_text, name='parse_resume'),
    path('api/resume/list/<int:user_id>/', get_all_resumes, name='get_all_resumes'),
    path('api/resume/get/<int:resume_id>/', get_resume_by_id, name='get_resume_by_id'),
    path('api/resume/delete/<int:resume_id>/', delete_resume, name='delete_resume'),
    path('api/resume/download/pdf/', download_resume_pdf, name='download_resume_pdf'),
    path('api/resume/download/doc/', download_resume_doc, name='download_resume_doc'),
    
    # Resume Draft API endpoints
    path('api/resume-draft/save/', save_resume_draft, name='save_resume_draft'),
    path('api/resume-draft/list/', get_resume_drafts, name='get_resume_drafts'),
    path('api/resume-draft/<int:draft_id>/', get_resume_draft, name='get_resume_draft'),
    path('api/resume-draft/<int:draft_id>/delete/', delete_resume_draft, name='delete_resume_draft'),
    path('api/resume-draft/<int:draft_id>/activate/', activate_resume_draft, name='activate_resume_draft'),
    path('api/resume-draft/<int:draft_id>/download/pdf/', download_resume_draft_pdf, name='download_resume_draft_pdf'),
    path('api/resume-draft/<int:draft_id>/download/doc/', download_resume_draft_doc, name='download_resume_draft_doc'),
    
    # Cover Letter Draft API endpoints
    path('api/cover-letter-draft/save/', save_cover_letter_draft, name='save_cover_letter_draft'),
    path('api/cover-letter-draft/list/', get_cover_letter_drafts, name='get_cover_letter_drafts'),
    path('api/cover-letter-draft/<int:draft_id>/', get_cover_letter_draft, name='get_cover_letter_draft'),
    path('api/cover-letter-draft/<int:draft_id>/delete/', delete_cover_letter_draft, name='delete_cover_letter_draft'),
    path('api/cover-letter-draft/skills/', get_cover_letter_skills, name='get_cover_letter_skills'),
    path('api/cover-letter-draft/achievements/', get_cover_letter_achievements, name='get_cover_letter_achievements'),
    path('api/cover-letter-draft/skills/save/', save_cover_letter_skills, name='save_cover_letter_skills'),
    path('api/cover-letter-draft/achievements/save/', save_cover_letter_achievements, name='save_cover_letter_achievements'),
    
    # Enhanced Profile API endpoints
    path('api/enhanced-profile/<int:user_id>/', user_profile_view, name='user_profile'),
    path('api/enhanced-profile/<int:user_id>/education/', education_list_view, name='education_list'),
    path('api/enhanced-profile/<int:user_id>/education/<int:education_id>/', education_detail_view, name='education_detail'),
    path('api/enhanced-profile/<int:user_id>/experience/', experience_list_view, name='experience_list'),
    path('api/enhanced-profile/<int:user_id>/experience/<int:experience_id>/', experience_detail_view, name='experience_detail'),
    path('api/enhanced-profile/<int:user_id>/projects/', project_list_view, name='project_list'),
    path('api/enhanced-profile/<int:user_id>/projects/<int:project_id>/', project_detail_view, name='project_detail'),
    path('api/enhanced-profile/<int:user_id>/certificates/', certificate_list_view, name='certificate_list'),
    path('api/enhanced-profile/<int:user_id>/certificates/<int:certificate_id>/', certificate_detail_view, name='certificate_detail'),
    path('api/enhanced-profile/<int:user_id>/achievements/', achievement_list_view, name='achievement_list'),
    path('api/enhanced-profile/<int:user_id>/achievements/<int:achievement_id>/', achievement_detail_view, name='achievement_detail'),
    path('api/enhanced-profile/<int:user_id>/skills/', skill_list_view, name='skill_list'),
    path('api/enhanced-profile/<int:user_id>/skills/<str:skill_name>/', skill_delete_view, name='skill_delete'),
    
    # New Complete Profile API endpoints (matching frontend profileService.js)
    path('api/profile/', get_update_profile, name='get_update_profile'),
    path('api/profile/avatar/', upload_avatar, name='upload_avatar'),
    path('api/profile/banner/', upload_banner, name='upload_banner'),
    path('api/profile/resume/', upload_resume, name='upload_resume'),
    path('api/profile/resume/delete/', delete_resume_new, name='delete_resume_new'),
    path('api/profile/attachments/', list_attachments, name='list_attachments'),
    path('api/profile/attachments/upload/', upload_attachment, name='upload_attachment'),
    path('api/profile/attachments/<int:attachment_id>/delete/', delete_attachment, name='delete_attachment'),
    path('api/profile/social-links/', update_social_links, name='update_social_links'),
    path('api/profile/skills/add/', add_skill_new, name='add_skill_new'),
    path('api/profile/skills/remove/', remove_skill_new, name='remove_skill_new'),
    
    # Work Experience endpoints
    path('api/profile/experience/add/', add_work_experience, name='add_work_experience'),
    path('api/profile/experience/<int:experience_id>/update/', update_work_experience, name='update_work_experience'),
    path('api/profile/experience/<int:experience_id>/delete/', delete_work_experience, name='delete_work_experience'),
    
    # Education endpoints
    path('api/profile/education/add/', add_education_new, name='add_education_new'),
    path('api/profile/education/<int:education_id>/update/', update_education_new, name='update_education_new'),
    path('api/profile/education/<int:education_id>/delete/', delete_education_new, name='delete_education_new'),
    
    # Certificate endpoints
    path('api/profile/certificates/add/', add_certificate_new, name='add_certificate_new'),
    path('api/profile/certificates/<int:certificate_id>/update/', update_certificate_new, name='update_certificate_new'),
    path('api/profile/certificates/<int:certificate_id>/delete/', delete_certificate_new, name='delete_certificate_new'),
    
    # Project endpoints
    path('api/profile/projects/add/', add_project_new, name='add_project_new'),
    path('api/profile/projects/<int:project_id>/update/', update_project_new, name='update_project_new'),
    path('api/profile/projects/<int:project_id>/delete/', delete_project_new, name='delete_project_new'),
    
    # Achievement endpoints
    path('api/profile/achievements/add/', add_achievement_new, name='add_achievement_new'),
    path('api/profile/achievements/<int:achievement_id>/update/', update_achievement_new, name='update_achievement_new'),
    path('api/profile/achievements/<int:achievement_id>/delete/', delete_achievement_new, name='delete_achievement_new'),
    
    # Responsibility endpoints
    path('api/profile/responsibilities/add/', add_responsibility, name='add_responsibility'),
    path('api/profile/responsibilities/<int:responsibility_id>/update/', update_responsibility, name='update_responsibility'),
    path('api/profile/responsibilities/<int:responsibility_id>/delete/', delete_responsibility, name='delete_responsibility'),
    
    # Resume Builder API endpoints
    path('api/profile/<int:user_id>/', get_complete_profile_for_resume, name='get_complete_profile'),
    path('api/profile/', get_complete_profile_for_resume, name='get_profile'),
    path('api/resume/builder/', resume_builder_api, name='resume_builder'),
    path('api/resume/builder/<int:resume_id>/', resume_builder_api, name='resume_builder_detail'),
    path('api/resume/list/', list_user_resumes, name='list_user_resumes'),
    path('api/resume/validate/', validate_resume_completeness, name='validate_resume'),
    
    # Streak & Visit Tracking endpoints
    path('api/streak/track-visit/', track_visit, name='track_visit'),
    path('api/streak/info/', get_streak_info, name='get_streak_info'),
    path('api/streak/calendar/', get_monthly_calendar, name='get_monthly_calendar'),
    path('api/streak/year-overview/', get_year_overview, name='get_year_overview'),
    path('api/streak/leaderboard/', get_all_users_leaderboard, name='get_all_users_leaderboard'),

    # ===== RECRUITER DASHBOARD ENDPOINTS =====
    path('api/recruiter/dashboard-stats/', dashboard_stats, name='dashboard_stats'),
    path('api/recruiter/candidates/', candidates_list, name='candidates_list'),
    path('api/recruiter/candidate/<int:candidate_id>/', candidate_profile, name='candidate_profile'),
    path('api/recruiter/candidate/<int:candidate_id>/interviews/', candidate_interviews, name='candidate_interviews'),
    path('api/recruiter/candidate/<int:candidate_id>/resumes/', candidate_resumes, name='candidate_resumes'),
    path('api/recruiter/company-job-apps/', company_job_applications, name='company_job_applications'),
    path('api/recruiter/course-analytics/', course_progress_analytics, name='course_progress_analytics'),
    path('api/recruiter/candidate/<int:candidate_id>/assessments/', candidate_assessments, name='candidate_assessments'),
    path('api/recruiter/shortlist-toggle/', toggle_shortlist, name='toggle_shortlist'),
    path('api/recruiter/pipeline/', hiring_pipeline, name='hiring_pipeline'),
    path('api/recruiter/create-company/', create_company_profile, name='create_company_profile'),
    path('api/recruiter/log-activity/', log_activity, name='log_activity'),
    path('api/recruiter/messaging-threads/', messaging_threads, name='messaging_threads'),
    path('api/recruiter/jobs/', recruiter_jobs, name='recruiter_jobs'),
    path('api/recruiter/create-job/', create_job, name='create_job'),
# Job update/delete endpoints (implement in recruiter_api_views.py later)
    # path('api/recruiter/jobs/<int:job_id>/', update_job, name='update_job'),
    # path('api/recruiter/jobs/<int:job_id>/delete/', delete_job, name='delete_job'),
    # path('api/recruiter/messages/<int:thread_id>/', messaging_thread_messages, name='messaging_thread_messages'),
    path('api/recruiter/messages/<int:thread_id>/send/', send_message, name='send_message'),
    path('api/recruiter/interview-schedules/', interview_schedules, name='interview_schedules'),
    path('api/recruiter/interview-schedules/create/', create_interview_schedule, name='create_interview_schedule'),
    path('api/recruiter/analytics-charts/', analytics_charts, name='analytics_charts'),
    path('api/recruiter/settings/', recruiter_settings, name='recruiter_settings'),
    path('api/recruiter/profile/', recruiter_profile, name='recruiter_profile'),
    path('api/recruiter/upload-avatar/', upload_recruiter_avatar, name='upload_recruiter_avatar'),
    
    # Certifications API (fixed syntax)
    path('api/certifications/', get_certifications, name='get_certifications'),
    path('api/certifications/add/', add_certification_api, name='add_certification'),
]
