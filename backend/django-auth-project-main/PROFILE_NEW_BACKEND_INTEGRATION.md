# ProfileNew Backend Integration Guide

## Overview
The new ProfileNew.jsx component is designed to work with a complete backend API system that handles all user profile management, work experience, education, certificates, projects, achievements, responsibilities, and social links.

## API Base URL
```
http://localhost:8000/api/
```

## Backend Setup Requirements

### 1. Django Models (models.py Integration)

```python
# auth_app/models.py additions

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    banner = models.ImageField(upload_to='banners/', null=True, blank=True)
    bio = models.CharField(max_length=500, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    location = models.CharField(max_length=200, blank=True)
    current_streak = models.IntegerField(default=0)
    max_streak = models.IntegerField(default=0)
    last_active = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Education(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='education')
    school = models.CharField(max_length=200)
    degree = models.CharField(max_length=100)
    field = models.CharField(max_length=200)
    start_year = models.IntegerField()
    end_year = models.IntegerField()
    grade = models.CharField(max_length=10, blank=True)
    cgpa = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True)
    description = models.TextField(blank=True)
    skills = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

class WorkExperience(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='work_experiences')
    company = models.CharField(max_length=200)
    position = models.CharField(max_length=200)
    duration = models.CharField(max_length=100)
    description = models.TextField()
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Responsibility(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='responsibilities')
    title = models.CharField(max_length=200)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

class Certificate(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='certificates')
    title = models.CharField(max_length=200)
    description = models.TextField()
    issuer = models.CharField(max_length=200)
    issue_date = models.DateField(null=True, blank=True)
    credential_url = models.URLField(blank=True)
    credential_id = models.CharField(max_length=200, blank=True)
    file = models.FileField(upload_to='certificates/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Project(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    technologies = models.CharField(max_length=500)
    link = models.URLField(blank=True)
    github_link = models.URLField(blank=True)
    image = models.ImageField(upload_to='projects/', null=True, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Achievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.DateField(null=True, blank=True)
    image = models.ImageField(upload_to='achievements/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class SocialLink(models.Model):
    PLATFORM_CHOICES = [
        ('github', 'GitHub'),
        ('linkedin', 'LinkedIn'),
        ('leetcode', 'LeetCode'),
        ('twitter', 'Twitter'),
        ('website', 'Website'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='social_links')
    platform = models.CharField(max_length=50, choices=PLATFORM_CHOICES)
    url = models.URLField()
    username = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Streak(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='streak')
    current = models.IntegerField(default=0)
    maximum = models.IntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

class Ranking(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='ranking')
    global_rank = models.IntegerField(null=True, blank=True)
    quiz_rank = models.IntegerField(null=True, blank=True)
    engineering_rank = models.IntegerField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

class Attachment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attachments')
    document_type = models.CharField(max_length=100)
    file = models.FileField(upload_to='attachments/')
    upload_date = models.DateTimeField(auto_now_add=True)
```

### 2. Django API Views (api_views.py)

```python
# auth_app/api_views.py - Profile API Endpoints

from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from .models import (
    UserProfile, Education, WorkExperience, Responsibility,
    Certificate, Project, Achievement, SocialLink, Streak, Ranking, Attachment
)
from .serializers import (
    UserProfileSerializer, EducationSerializer, WorkExperienceSerializer,
    ResponsibilitySerializer, CertificateSerializer, ProjectSerializer,
    AchievementSerializer, SocialLinkSerializer, StreakSerializer,
    RankingSerializer, AttachmentSerializer
)

# ============ Profile Endpoints ============

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """Get or update user profile"""
    try:
        profile = UserProfile.objects.get(user=request.user)
    except UserProfile.DoesNotExist:
        profile = UserProfile.objects.create(user=request.user)
    
    if request.method == 'GET':
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ============ Work Experience Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def work_experience_list(request):
    """Get all work experiences or create new one"""
    if request.method == 'GET':
        experiences = WorkExperience.objects.filter(user=request.user)
        serializer = WorkExperienceSerializer(experiences, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = WorkExperienceSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def work_experience_detail(request, pk):
    """Get, update or delete specific work experience"""
    try:
        experience = WorkExperience.objects.get(id=pk, user=request.user)
    except WorkExperience.DoesNotExist:
        return Response(
            {'error': 'Work experience not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = WorkExperienceSerializer(experience)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = WorkExperienceSerializer(experience, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        experience.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Education Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def education_list(request):
    """Get all education or create new"""
    if request.method == 'GET':
        education = Education.objects.filter(user=request.user)
        serializer = EducationSerializer(education, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = EducationSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def education_detail(request, pk):
    """Get, update or delete specific education"""
    try:
        education = Education.objects.get(id=pk, user=request.user)
    except Education.DoesNotExist:
        return Response(
            {'error': 'Education not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = EducationSerializer(education)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = EducationSerializer(education, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        education.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Responsibility Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def responsibility_list(request):
    """Get all responsibilities or create new"""
    if request.method == 'GET':
        responsibilities = Responsibility.objects.filter(user=request.user)
        serializer = ResponsibilitySerializer(responsibilities, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = ResponsibilitySerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def responsibility_detail(request, pk):
    """Get, update or delete specific responsibility"""
    try:
        responsibility = Responsibility.objects.get(id=pk, user=request.user)
    except Responsibility.DoesNotExist:
        return Response(
            {'error': 'Responsibility not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = ResponsibilitySerializer(responsibility)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = ResponsibilitySerializer(responsibility, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        responsibility.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Certificate Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def certificate_list(request):
    """Get all certificates or create new"""
    if request.method == 'GET':
        certificates = Certificate.objects.filter(user=request.user)
        serializer = CertificateSerializer(certificates, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = CertificateSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def certificate_detail(request, pk):
    """Get, update or delete specific certificate"""
    try:
        certificate = Certificate.objects.get(id=pk, user=request.user)
    except Certificate.DoesNotExist:
        return Response(
            {'error': 'Certificate not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = CertificateSerializer(certificate)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = CertificateSerializer(certificate, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        certificate.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Project Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def project_list(request):
    """Get all projects or create new"""
    if request.method == 'GET':
        projects = Project.objects.filter(user=request.user)
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = ProjectSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def project_detail(request, pk):
    """Get, update or delete specific project"""
    try:
        project = Project.objects.get(id=pk, user=request.user)
    except Project.DoesNotExist:
        return Response(
            {'error': 'Project not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = ProjectSerializer(project)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = ProjectSerializer(project, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        project.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Achievement Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def achievement_list(request):
    """Get all achievements or create new"""
    if request.method == 'GET':
        achievements = Achievement.objects.filter(user=request.user)
        serializer = AchievementSerializer(achievements, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = AchievementSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def achievement_detail(request, pk):
    """Get, update or delete specific achievement"""
    try:
        achievement = Achievement.objects.get(id=pk, user=request.user)
    except Achievement.DoesNotExist:
        return Response(
            {'error': 'Achievement not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = AchievementSerializer(achievement)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = AchievementSerializer(achievement, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        achievement.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ============ Social Links Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def social_links_list(request):
    """Get all social links or create new"""
    if request.method == 'GET':
        links = SocialLink.objects.filter(user=request.user)
        serializer = SocialLinkSerializer(links, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = SocialLinkSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ============ Streak & Ranking Endpoints ============

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def streak_detail(request):
    """Get user streak information"""
    try:
        streak = Streak.objects.get(user=request.user)
    except Streak.DoesNotExist:
        streak = Streak.objects.create(user=request.user)
    
    serializer = StreakSerializer(streak)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ranking_detail(request):
    """Get user ranking information"""
    try:
        ranking = Ranking.objects.get(user=request.user)
    except Ranking.DoesNotExist:
        ranking = Ranking.objects.create(user=request.user)
    
    serializer = RankingSerializer(ranking)
    return Response(serializer.data)

# ============ Attachment Endpoints ============

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def attachment_list(request):
    """Get all attachments or upload new"""
    if request.method == 'GET':
        attachments = Attachment.objects.filter(user=request.user)
        serializer = AttachmentSerializer(attachments, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        data = request.data
        data['user'] = request.user.id
        serializer = AttachmentSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def attachment_detail(request, pk):
    """Delete specific attachment"""
    try:
        attachment = Attachment.objects.get(id=pk, user=request.user)
    except Attachment.DoesNotExist:
        return Response(
            {'error': 'Attachment not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    attachment.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
```

### 3. URL Configuration (urls.py)

```python
# auth_app/urls.py

from django.urls import path
from . import api_views

urlpatterns = [
    # Profile endpoints
    path('api/profile/', api_views.user_profile, name='user-profile'),
    
    # Work Experience endpoints
    path('api/work-experience/', api_views.work_experience_list, name='work-experience-list'),
    path('api/work-experience/<int:pk>/', api_views.work_experience_detail, name='work-experience-detail'),
    
    # Education endpoints
    path('api/education/', api_views.education_list, name='education-list'),
    path('api/education/<int:pk>/', api_views.education_detail, name='education-detail'),
    
    # Responsibility endpoints
    path('api/responsibility/', api_views.responsibility_list, name='responsibility-list'),
    path('api/responsibility/<int:pk>/', api_views.responsibility_detail, name='responsibility-detail'),
    
    # Certificate endpoints
    path('api/certificate/', api_views.certificate_list, name='certificate-list'),
    path('api/certificate/<int:pk>/', api_views.certificate_detail, name='certificate-detail'),
    
    # Project endpoints
    path('api/project/', api_views.project_list, name='project-list'),
    path('api/project/<int:pk>/', api_views.project_detail, name='project-detail'),
    
    # Achievement endpoints
    path('api/achievement/', api_views.achievement_list, name='achievement-list'),
    path('api/achievement/<int:pk>/', api_views.achievement_detail, name='achievement-detail'),
    
    # Social links endpoints
    path('api/social-links/', api_views.social_links_list, name='social-links-list'),
    
    # Streak & Ranking endpoints
    path('api/streak/', api_views.streak_detail, name='streak-detail'),
    path('api/ranking/', api_views.ranking_detail, name='ranking-detail'),
    
    # Attachment endpoints
    path('api/attachment/', api_views.attachment_list, name='attachment-list'),
    path('api/attachment/<int:pk>/', api_views.attachment_detail, name='attachment-detail'),
]
```

## Frontend Integration - API Service Module

Create a new file: `src/services/profileService.js`

```javascript
const API_BASE_URL = 'http://localhost:8000';

// Helper to get auth token
const getAuthToken = () => {
  const user = localStorage.getItem('user');
  if (user) {
    try {
      return JSON.parse(user).token;
    } catch (e) {
      return null;
    }
  }
  return null;
};

// Helper to make API calls
const apiCall = async (endpoint, method = 'GET', data = null) => {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getAuthToken()}`
  };

  const config = {
    method,
    headers,
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.detail || result.error || 'API Error');
    }
    
    return result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Profile Service
export const profileService = {
  // Profile
  getProfile: () => apiCall('/api/profile/'),
  updateProfile: (data) => apiCall('/api/profile/', 'PUT', data),

  // Work Experience
  getWorkExperiences: () => apiCall('/api/work-experience/'),
  createWorkExperience: (data) => apiCall('/api/work-experience/', 'POST', data),
  updateWorkExperience: (id, data) => apiCall(`/api/work-experience/${id}/`, 'PUT', data),
  deleteWorkExperience: (id) => apiCall(`/api/work-experience/${id}/`, 'DELETE'),

  // Education
  getEducation: () => apiCall('/api/education/'),
  createEducation: (data) => apiCall('/api/education/', 'POST', data),
  updateEducation: (id, data) => apiCall(`/api/education/${id}/`, 'PUT', data),
  deleteEducation: (id) => apiCall(`/api/education/${id}/`, 'DELETE'),

  // Responsibility
  getResponsibilities: () => apiCall('/api/responsibility/'),
  createResponsibility: (data) => apiCall('/api/responsibility/', 'POST', data),
  updateResponsibility: (id, data) => apiCall(`/api/responsibility/${id}/`, 'PUT', data),
  deleteResponsibility: (id) => apiCall(`/api/responsibility/${id}/`, 'DELETE'),

  // Certificate
  getCertificates: () => apiCall('/api/certificate/'),
  createCertificate: (data) => apiCall('/api/certificate/', 'POST', data),
  updateCertificate: (id, data) => apiCall(`/api/certificate/${id}/`, 'PUT', data),
  deleteCertificate: (id) => apiCall(`/api/certificate/${id}/`, 'DELETE'),

  // Project
  getProjects: () => apiCall('/api/project/'),
  createProject: (data) => apiCall('/api/project/', 'POST', data),
  updateProject: (id, data) => apiCall(`/api/project/${id}/`, 'PUT', data),
  deleteProject: (id) => apiCall(`/api/project/${id}/`, 'DELETE'),

  // Achievement
  getAchievements: () => apiCall('/api/achievement/'),
  createAchievement: (data) => apiCall('/api/achievement/', 'POST', data),
  updateAchievement: (id, data) => apiCall(`/api/achievement/${id}/`, 'PUT', data),
  deleteAchievement: (id) => apiCall(`/api/achievement/${id}/`, 'DELETE'),

  // Social Links
  getSocialLinks: () => apiCall('/api/social-links/'),
  createSocialLink: (data) => apiCall('/api/social-links/', 'POST', data),

  // Streak & Ranking
  getStreak: () => apiCall('/api/streak/'),
  getRanking: () => apiCall('/api/ranking/'),

  // Attachments
  getAttachments: () => apiCall('/api/attachment/'),
  uploadAttachment: (data) => apiCall('/api/attachment/', 'POST', data),
  deleteAttachment: (id) => apiCall(`/api/attachment/${id}/`, 'DELETE'),
};

export default profileService;
```

## Integration Instructions

### Step 1: Update ProfileNew.jsx to use API

Replace the initialization of state data with API calls:

```jsx
useEffect(() => {
  // Load all profile data from backend
  const loadProfileData = async () => {
    try {
      const [profile, works, education, responsibilities, certificates, 
              projects, achievements, socialLinks, streak, ranking, attachments] = 
      await Promise.all([
        profileService.getProfile(),
        profileService.getWorkExperiences(),
        profileService.getEducation(),
        profileService.getResponsibilities(),
        profileService.getCertificates(),
        profileService.getProjects(),
        profileService.getAchievements(),
        profileService.getSocialLinks(),
        profileService.getStreak(),
        profileService.getRanking(),
        profileService.getAttachments(),
      ]);

      setProfileData(profile);
      setWorkExperiences(works);
      setEducation(education[0] || education);
      setResponsibilities(responsibilities);
      setCertificates(certificates);
      setProjects(projects);
      setAchievements(achievements);
      setSocialLinks(socialLinks);
      setStreaks(streak);
      setRankings(ranking);
      setAttachments(attachments);
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  loadProfileData();
}, []);
```

### Step 2: Add API calls to handlers

```jsx
const handleProfileUpdate = async () => {
  try {
    await profileService.updateProfile(profileData);
    setIsEditingProfile(false);
    // Show success message
  } catch (error) {
    console.error('Error updating profile:', error);
  }
};

const handleSaveWork = async () => {
  try {
    if (editingWork) {
      await profileService.updateWorkExperience(editingWork.id, workForm);
    } else {
      await profileService.createWorkExperience(workForm);
    }
    // Reload work experiences
    const works = await profileService.getWorkExperiences();
    setWorkExperiences(works);
    setShowWorkModal(false);
  } catch (error) {
    console.error('Error saving work experience:', error);
  }
};
```

## Features Implemented

✅ **Profile Management**
- User avatar and banner
- Bio and location
- Contact information

✅ **Work Experience**
- Add/Edit/Delete work experiences
- Company, position, duration tracking

✅ **Education**
- School, degree, field tracking
- CGPA and grade management
- Skills acquired listing

✅ **Responsibilities**
- Add/Edit/Delete responsibilities
- Leadership tracking

✅ **Certificates**
- Certificate management
- Issuer and credential tracking

✅ **Projects**
- Project management
- Technologies and links

✅ **Achievements**
- Achievement tracking
- Recognition management

✅ **Social Links**
- GitHub, LinkedIn, LeetCode profiles
- Social media integration

✅ **Streaks & Rankings**
- Streak tracking
- Global, Quiz, Engineering rankings

✅ **Attachments**
- Resume and document uploads
- File management

## Testing

### Test with cURL:

```bash
# Get profile
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/profile/

# Create work experience
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"company": "Tech Corp", "position": "Developer", "duration": "2024-Present", "description": "Working on web apps"}' \
  http://localhost:8000/api/work-experience/

# Get all work experiences
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/work-experience/
```

## Security Considerations

- All endpoints require authentication
- User can only access their own data
- Implement CSRF protection
- Use HTTPS in production
- Validate and sanitize all inputs
- Rate limit API endpoints
- Implement proper CORS configuration

## Next Steps

1. Create serializers for all models
2. Set up Django REST Framework
3. Configure authentication tokens
4. Run migrations: `python manage.py migrate`
5. Test all endpoints
6. Integrate profileService in ProfileNew.jsx
7. Add error handling and loading states
8. Implement success/error toast notifications
