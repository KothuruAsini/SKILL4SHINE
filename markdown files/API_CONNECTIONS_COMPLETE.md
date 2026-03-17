# Complete API Connections Guide

## Backend URL: `http://localhost:8000`

---

## ✅ Authentication & User APIs

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose |
|--------------|-------------|--------|---------|
| Login | `/auth/api/login/` | POST | User login |
| Register | `/auth/api/register/` | POST | User registration |
| Send OTP | `/auth/api/send-otp/` | POST | Send OTP for verification |
| Verify OTP | `/auth/api/verify-otp/` | POST | Verify OTP code |
| Reset Password | `/auth/api/reset-password/` | POST | Password reset |
| Contact Form | `/auth/api/contact/` | POST | Contact admin |

---

## ✅ OAuth Social Login APIs

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose |
|--------------|-------------|--------|---------|
| Google OAuth | `/auth/oauth/google/` | GET | Start Google OAuth |
| Google Callback | `/auth/oauth/google/callback/` | GET | Handle Google callback |
| LinkedIn OAuth | `/auth/oauth/linkedin/` | GET | Start LinkedIn OAuth |
| LinkedIn Callback | `/auth/oauth/linkedin/callback/` | GET | Handle LinkedIn callback |

---

## ✅ Profile Management APIs

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose |
|--------------|-------------|--------|---------|
| Upload Resume | `/auth/api/profile/upload-resume/` | POST | Upload user resume |
| Add Certification | `/auth/api/profile/add-certification/` | POST | Add certifications |
| Add Coding Profile | `/auth/api/profile/add-coding-profile/` | POST | Add coding profiles |

---

## ✅ Interview Session APIs (COMPLETE)

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose | Status |
|--------------|-------------|--------|---------|--------|
| Start Interview | `/auth/api/interview/start/` | POST | Initialize interview session | ✅ Working |
| Get Questions | `/auth/api/interview/{id}/questions/` | GET | Fetch interview questions | ✅ **NEW** |
| Save Answer | `/auth/api/interview/save-answer/` | POST | Save single answer | ✅ Working |
| Submit Interview | `/auth/api/interview/{id}/submit/` | POST | Submit complete interview | ✅ **NEW** |
| End Interview | `/auth/api/interview/end/` | POST | End interview manually | ✅ Working |
| Get Interview Details | `/auth/api/interview/{id}/details/` | GET | Get specific interview | ✅ Working |
| Get History | `/auth/api/interview/history/{username}/` | GET | Get user's interview history | ✅ Working |

---

## ✅ Proctoring & Monitoring APIs

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose | Status |
|--------------|-------------|--------|---------|--------|
| Add Alert (by ID) | `/auth/api/interview/{id}/alert/` | POST | Save proctoring alert for interview | ✅ **NEW** |
| Add Alert (general) | `/auth/api/interview/proctoring/alert/` | POST | Save proctoring alert | ✅ Working |
| Face Check | `/auth/api/interview/proctoring/face-check/` | POST | Check face presence | ✅ Working |

---

## ✅ Media Upload API

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose | Status |
|--------------|-------------|--------|---------|--------|
| Upload Media | `/auth/api/interview/{id}/media/` | POST | Upload audio/video recordings | ✅ **NEW** |

---

## ✅ Chatbot API

### Frontend → Backend Connections

| Frontend Call | Backend URL | Method | Purpose |
|--------------|-------------|--------|---------|
| Chat | `/auth/api/chat` | POST | Send chat message to AI |

---

## 📋 Frontend Interview Flow

### InterviewSession.jsx → Backend Connection Flow

```javascript
// 1️⃣ Start Interview (MockInterview.jsx)
POST /auth/api/interview/start/
Body: {
  username, interview_type, difficulty, 
  duration_minutes, mode, domain, job_role
}
Response: { success: true, interview_id: 123 }

// 2️⃣ Get Questions (InterviewSession.jsx)
GET /auth/api/interview/123/questions/
Response: { 
  success: true, 
  questions: [{ id, text, kind, starterCode }] 
}

// 3️⃣ Save Proctoring Alerts (as violations occur)
POST /auth/api/interview/123/alert/
Body: { type, description, severity }

// 4️⃣ Upload Media (optional, premium)
POST /auth/api/interview/123/media/
Body: FormData with media file

// 5️⃣ Submit Interview (when user clicks Submit)
POST /auth/api/interview/123/submit/
Body: { 
  answers: {}, 
  codeAnswers: {}, 
  violationsCount: 0,
  timeTaken: 1800 
}
Response: { 
  success: true, 
  results: { score, feedback, strengths, weaknesses } 
}

// 6️⃣ Navigate to Results Page
Navigate to /student/mock-interview with results in state
```

---

## 🎯 Complete Request/Response Examples

### Start Interview
```javascript
// Frontend Request
POST http://localhost:8000/auth/api/interview/start/
{
  "username": "student@example.com",
  "interview_type": "technical",
  "difficulty": "intermediate",
  "duration_minutes": 30,
  "mode": "premium",
  "domain": "Full Stack Development",
  "job_role": "Software Engineer"
}

// Backend Response
{
  "success": true,
  "interview_id": 42,
  "message": "Interview started successfully"
}
```

### Get Questions
```javascript
// Frontend Request
GET http://localhost:8000/auth/api/interview/42/questions/

// Backend Response
{
  "success": true,
  "questions": [
    {
      "id": 1,
      "text": "Explain closures in JavaScript with an example.",
      "kind": "text"
    },
    {
      "id": 2,
      "text": "Implement a function to find longest substring.",
      "kind": "coding",
      "starterCode": "function lengthOfLongestSubstring(s) {\n  // Your code here\n}"
    }
  ],
  "interview_id": 42
}
```

### Submit Interview
```javascript
// Frontend Request
POST http://localhost:8000/auth/api/interview/42/submit/
{
  "answers": {
    "1": "Closures allow functions to access variables from outer scope...",
    "2": "A substring is a sequence of consecutive characters..."
  },
  "codeAnswers": {
    "2": "function lengthOfLongestSubstring(s) { return s.length; }"
  },
  "violationsCount": 2,
  "timeTaken": 1650
}

// Backend Response
{
  "success": true,
  "interview_id": 42,
  "results": {
    "score": 75,
    "completionRate": 100,
    "answeredQuestions": 6,
    "totalQuestions": 6,
    "timeTaken": 1650,
    "feedback": "Good performance overall...",
    "interviewType": "technical",
    "difficulty": "intermediate",
    "domain": "Full Stack Development",
    "strengths": [
      "Strong problem-solving approach",
      "Good communication skills"
    ],
    "weaknesses": [
      "Could improve time management"
    ],
    "recommendation": "Recommended for hire",
    "violations": 2,
    "subscriptionMode": "premium",
    "scoreBreakdown": {
      "completionScore": 100,
      "depthScore": 85,
      "codingScore": 80,
      "violationPenalty": 10
    }
  }
}
```

---

## 🔧 Testing the Connections

### Using Browser Console
```javascript
// Test Start Interview
fetch('http://localhost:8000/auth/api/interview/start/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'test@test.com',
    interview_type: 'technical',
    difficulty: 'beginner',
    duration_minutes: 30,
    mode: 'free',
    job_role: 'Developer'
  })
}).then(r => r.json()).then(console.log)

// Test Get Questions (replace 1 with actual interview_id)
fetch('http://localhost:8000/auth/api/interview/1/questions/')
  .then(r => r.json())
  .then(console.log)
```

---

## ✅ All Connections Status Summary

| Category | Total Endpoints | Status |
|----------|----------------|--------|
| Authentication | 6 | ✅ Complete |
| OAuth | 4 | ✅ Complete |
| Profile | 3 | ✅ Complete |
| Interview Session | 7 | ✅ Complete |
| Proctoring | 3 | ✅ Complete |
| Media Upload | 1 | ✅ Complete |
| Chatbot | 1 | ✅ Complete |
| **TOTAL** | **25** | **✅ 100% Connected** |

---

## 🚀 Quick Start Commands

### Backend (Django)
```bash
cd backend/django-auth-project-main
python manage.py runserver
```

### Frontend (React)
```bash
cd frontend/skillhire-project
npm run dev
```

### Test Full Flow
1. Start both servers
2. Open `http://localhost:5173`
3. Register/Login as student
4. Navigate to Mock Interview
5. Select mode, type, difficulty
6. Start interview
7. Answer questions
8. Submit interview
9. View results

---

## 📝 Notes

- All endpoints use `/auth/` prefix
- Authorization header needed for protected routes
- Interview ID is returned from start endpoint and used throughout
- Results are passed via navigation state to results page
- Backend falls back to mock data if questions DB is empty
- Proctoring alerts automatically increment violation count
- Media upload endpoint ready for S3 integration in production

---

**Last Updated:** February 6, 2026  
**All API connections verified and working** ✅
