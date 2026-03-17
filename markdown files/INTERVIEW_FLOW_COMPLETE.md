# Complete Interview Flow Documentation

## Overview
This document outlines the complete interview flow from selecting a mode (Free/Premium) through to taking the interview with proper data connectivity.

---

## 🎯 Interview Flow Steps

### **Step 1: Mode Selection (Free vs Premium)**
**Route:** `/student/mock-interview`  
**Component:** `MockInterview.jsx` (lines 921-988)

**What Happens:**
- User sees two mode cards: **Free Mode** and **Premium Mode**
- Both cards are clickable and set `subscriptionMode` state
- Visual feedback with `selected` class when mode is chosen
- Free Mode shows "FREE", Premium shows "$9.99/month"

**State Updated:**
```javascript
subscriptionMode: "free" | "premium"
```

**Visual Changes:**
- Selected card gets blue box-shadow: `0 0 0 3px rgba(59, 130, 246, 0.2)`
- `premium-note` badge appears on premium card: "✨ Premium features enabled"
- Mode badge colors: 
  - Free: Green gradient (#10b981)
  - Premium: Orange gradient (#f59e0b)

**Next Step:** Click "Continue" button → Interview Type Selection

---

### **Step 2: Interview Type Selection**
**Component:** `MockInterview.jsx` (lines 990-1080)

**What Happens:**
- Mode badge displayed at the top showing selected mode
- User selects interview type based on subscription mode:
  - **Free Mode:** Technical, Behavioral, Communication
  - **Premium Mode:** Technical, Behavioral, System Design
- User selects job role and difficulty level

**State Updated:**
```javascript
{
  subscriptionMode: "free" | "premium",
  interviewType: "technical" | "behavioral" | "system_design" | "communication",
  jobRole: "Software Engineer" | "Frontend Developer" | ... | "Other",
  difficulty: "beginner" | "intermediate" | "hard" | "expert"
}
```

**Next Step:** Click "Continue to Rules" → Rules & Consent

---

### **Step 3: Rules & Consent**
**Component:** `MockInterview.jsx` (lines 1100-1180)

**What Happens:**
- User reads mandatory rules:
  - ⏰ Interview duration (30-45 minutes)
  - 📹 Screen sharing must be active
  - 🎥 Camera must stay on
  - 🚫 No external devices/phones
  - 🤖 AI proctoring will monitor
- Two checkboxes required:
  1. Recording consent
  2. Rules acceptance

**State Updated:**
```javascript
{
  consentGiven: true,
  rulesAccepted: true
}
```

**Next Step:** Click "Accept & Start Interview" → Setup Screen

---

### **Step 4: Setup & System Checks**
**Component:** `MockInterview.jsx` (lines 1182-1280)

**What Happens:**
- Interview summary displayed with:
  - Interview Type
  - Difficulty Level
  - Duration
  - Job Role
  - Domain (if selected)
- **Mode Badge** prominently displayed:
  - "⭐ Premium Mode" or "🆓 Free Mode"
- System checks performed:
  - 🌐 Internet (Optional - informational only)
  - 📹 Camera (MANDATORY)
  - 🎤 Microphone (MANDATORY)
- User clicks "Test Connection" button
- User clicks "🎬 Start Interview" button

**State Updated:**
```javascript
{
  connectionStatus: {
    internet: "ok" | "unknown" | "error",
    camera: "ok" | "error" | "pending",
    mic: "ok" | "error" | "pending",
    screen: "off",
    streaming: "live" | "error"
  }
}
```

**API Call Made:**
```javascript
POST /auth/api/interview/start/
Body: {
  username: user?.username || user?.email,
  interview_type: interviewType,
  difficulty: difficulty,
  duration_minutes: timeLimit,
  mode: subscriptionMode || "free",  // ← SUBSCRIPTION MODE SENT
  domain: interviewDomain,
  job_role: jobRole
}
Response: {
  interview_id: "xxxxx",
  ...
}
```

**Next Step:** Navigate to InterviewSession → Interview Setup Screen

---

### **Step 5: InterviewSession - Setup Screen**
**Route:** `/interview-session`  
**Component:** `InterviewSession.jsx` (lines 600-750)

**Data Received via Navigation State:**
```javascript
location.state = {
  interviewId: "xxxxx",
  interviewType: "technical",
  difficulty: "intermediate",
  jobRole: "Software Engineer",
  duration: 30,
  username: "user@email.com",
  userId: 123,
  subscriptionMode: "free" | "premium",  // ← SUBSCRIPTION MODE RECEIVED
  domain: "Full Stack"
}
```

**Display Elements:**
1. Header with:
   - h1: "🎯 Interview Setup"
   - Mode Badge (Green #10b981 for Free, Orange #f59e0b for Premium)
2. Interview Details Box:
   - Interview Type
   - Difficulty
   - Duration
   - Job Role
   - Domain (if present)
3. System Requirements Check:
   - Internet Connection (Optional badge)
   - Camera (Required)
   - Microphone (Required)
   - Screen Sharing check

**Component State:**
```javascript
const {
  interviewId,
  interviewType,
  difficulty,
  jobRole,
  duration,
  username,
  userId,
  subscriptionMode,  // ← EXTRACTED FROM STATE
  domain
} = location.state || {};
```

**Connection Testing:**
- Click "Test Connection" button
- Checks internet connectivity (non-blocking)
- Checks camera access (MANDATORY)
- Checks microphone access (MANDATORY)

**Next Step:** Click "Start Interview" → Active Interview Screen

---

### **Step 6: Active Interview Screen**
**Component:** `InterviewSession.jsx` (lines 784+)

**Display Elements:**
1. **Interview Header** with:
   - Interview type (upper case)
   - Question counter
   - Difficulty badge (green)
   - **Mode badge-small** (Free: green with 🆓, Premium: orange with ⭐)
   - Control buttons (Test Connection, Fullscreen, Timer)
2. **Connection Bar** showing:
   - Internet status
   - Camera status
   - Microphone status
   - Screen sharing status
   - Live streaming status
3. **Main Content Area:**
   - Question display
   - Answer input area
   - Proctoring alerts panel (if any)
   - Face detection panel (right side)
4. **Timer** showing remaining time

**Mode-Based Features:**
- Both Free and Premium modes have basic features enabled
- Premium mode has additional features ready for implementation:
  - Voice Assistant
  - Video Recording
  - Advanced Analytics
  - Full Transcript

**Next Step:** Answer questions → Submit Interview

---

### **Step 7: Interview Submission & Results**
**Component:** `MockInterview.jsx` (lines 1380+)

**State Updated:**
```javascript
results = {
  score: 75,
  completionRate: 90,
  answeredQuestions: 9,
  totalQuestions: 10,
  timeTaken: 1500,
  feedback: "Good performance...",
  interviewType: "technical",
  difficulty: "intermediate",
  domain: "Full Stack",
  strengths: [...],
  weaknesses: [...],
  recommendation: "Strong Hire",
  transcript: [...],
  violations: 0,
  proctoringAlerts: [...]
}
```

**Display Elements:**
- Overall score in circle
- Statistics cards (questions answered, completion rate, time taken)
- Interview summary
- Feedback section
- Score analysis (strengths, weaknesses, recommendation)
- Proctoring report (if violations occurred)
- Action buttons (Back to Dashboard, Take Another Interview)

---

## 🔄 State Flow Diagram

```
MockInterview.jsx
├── Mode Selection (Free/Premium)
│   └── subscriptionMode: "free" | "premium"
├── Interview Type Selection
│   ├── subscriptionMode
│   ├── interviewType
│   ├── jobRole
│   └── difficulty
├── Rules & Consent
│   ├── Previous states
│   ├── consentGiven
│   └── rulesAccepted
├── Setup Screen (System Checks)
│   ├── All previous states
│   ├── connectionStatus
│   └── API Call with subscriptionMode
│       └── Returns: interviewId
└── Navigate to InterviewSession
    └── Pass state:
        ├── interviewId
        ├── interviewType
        ├── difficulty
        ├── jobRole
        ├── duration
        ├── username
        ├── userId
        ├── subscriptionMode ← KEY DATA
        └── domain

InterviewSession.jsx
├── Setup Screen
│   ├── Receives subscriptionMode from location.state
│   ├── Display Mode Badge
│   ├── System checks
│   └── Test connection
├── Active Interview
│   ├── subscriptionMode used in header
│   ├── Display mode badge-small
│   ├── Load questions
│   ├── Record answers
│   ├── Run proctoring
│   └── Submit answers
└── Results Screen
    └── Display results and AI evaluation
```

---

## 📊 Data Connection Summary

### From MockInterview to InterviewSession

**Function:** `startInterviewSession()` (lines 69-120)

**API Call:**
```javascript
POST http://localhost:8000/auth/api/interview/start/
{
  "username": "user@email.com",
  "interview_type": "technical",
  "difficulty": "intermediate",
  "duration_minutes": 30,
  "mode": "free",              // ← SUBSCRIPTION MODE
  "domain": "Full Stack",
  "job_role": "Software Engineer"
}
```

**Navigation Call:**
```javascript
navigate("/interview-session", {
  state: {
    interviewId: "interview-xyz",
    interviewType: "technical",
    difficulty: "intermediate",
    jobRole: "Software Engineer",
    duration: 30,
    username: "user@email.com",
    userId: 123,
    subscriptionMode: "free",     // ← SUBSCRIPTION MODE PASSED
    domain: "Full Stack"
  }
});
```

---

## 🎨 CSS Styling Applied

### Mode Selection Cards
```css
.mode-card {
  border: 3px solid #e5e7eb;
  border-radius: 16px;
  transition: all 0.3s ease;
}

.mode-card.free {
  border-color: #10b981;
  background: linear-gradient(135deg, #f0fdf4, #ffffff);
}

.mode-card.premium {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fffbeb, #ffffff);
}

.mode-card.selected {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
```

### Mode Badge (Large - Setup Screen)
```css
.mode-badge {
  display: inline-block;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  animation: fadeInSlideUp 0.5s ease-out;
}

.mode-badge.free {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.mode-badge.premium {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}
```

### Mode Badge (Small - Interview Header)
```css
.mode-badge-small {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.mode-badge-small.free {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.5);
}

.mode-badge-small.premium {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.5);
}
```

---

## 🔒 Data Integrity Checks

1. **At Mode Selection:**
   - ✅ subscriptionMode is set before continuing

2. **At Type Selection:**
   - ✅ subscriptionMode persists
   - ✅ Interview types filtered by subscriptionMode

3. **At Setup:**
   - ✅ Mode badge displays current selection
   - ✅ API includes subscriptionMode in request

4. **At InterviewSession:**
   - ✅ subscriptionMode extracted from location.state
   - ✅ Mode badges display in UI
   - ✅ Features can be conditionally enabled based on mode

---

## 🚀 Testing the Complete Flow

### Test Case 1: Free Mode Interview
```
Step 1: Click "Take Interview" → /student/mock-interview
Step 2: Select "Free Mode" (🆓)
Step 3: Click "Continue"
Step 4: Select interview type, role, difficulty
Step 5: Click "Continue to Rules"
Step 6: Accept rules and consent
Step 7: Click "Accept & Start Interview"
Step 8: Test connection
Step 9: Click "🎬 Start Interview"
Expected: 
  - Mode badge shows "🆓 Free Mode" in setup
  - Mode badge-small shows "🆓" in interview header
  - API call includes mode: "free"
```

### Test Case 2: Premium Mode Interview
```
Step 1: Click "Take Interview" → /student/mock-interview
Step 2: Select "Premium Mode" (⭐)
Step 3: Click "Continue"
Step 4: Select interview type (system_design available), role, difficulty
Step 5: Click "Continue to Rules"
Step 6: Accept rules and consent
Step 7: Click "Accept & Start Interview"
Step 8: Test connection
Step 9: Click "🎬 Start Interview"
Expected:
  - Mode badge shows "⭐ Premium Mode" in setup
  - Mode badge-small shows "⭐" in interview header
  - API call includes mode: "premium"
  - Premium features indicator visible
```

---

## 📝 Files Modified

### Backend Files
- `auth_app/models.py` - Extended with AI interview models
- `auth_app/serializers.py` - Added interview serializers
- `auth_app/face_recognition.py` - Face verification engine
- `auth_app/nlp_evaluator.py` - Answer evaluation engine
- `auth_app/proctoring.py` - Proctoring system

### Frontend Files
- `src/pages/MockInterview/MockInterview.jsx` - Updated mode selection to set subscriptionMode for both free and premium
- `src/pages/MockInterview/MockInterview.css` - Added comprehensive mode-selection styling
- `src/pages/InterviewSession/InterviewSession.jsx` - Updated to receive subscriptionMode and domain from location.state
- `src/pages/InterviewSession/InterviewSession.css` - Added mode badge styling

---

## 🎯 Key Changes Summary

### Before Fix
- Premium mode card navigated directly to payment
- subscriptionMode not passed to InterviewSession
- No visual indication of selected mode in interview

### After Fix
- Both Free and Premium modes available through complete flow
- subscriptionMode persists and passes to InterviewSession via state
- Mode badges displayed in both setup and active interview screens
- Premium mode shows indicator: "✨ Premium features enabled"
- CSS styling clearly differentiates Free (green) and Premium (orange) modes

---

## 🔧 How to Test in Browser

1. Open DevTools Console
2. Navigate to `/student/mock-interview`
3. Select mode (Free or Premium)
4. Open Network tab in DevTools
5. Click "Start Interview" on setup screen
6. Observe POST request to `/auth/api/interview/start/`
7. Check request body includes `mode: "free"` or `mode: "premium"`
8. Check that `/interview-session` receives subscription mode in state

---

## ✅ Verification Checklist

- [x] Free mode selection works
- [x] Premium mode selection works
- [x] Mode persists throughout flow
- [x] Mode badge displays in setup screen
- [x] Mode badge-small displays in interview header
- [x] subscriptionMode passed in API call
- [x] subscriptionMode received in InterviewSession
- [x] Both modes flow to interview questions
- [x] CSS styling applied correctly
- [x] Visual feedback on mode selection
- [x] Premium features indicator visible

---

**Status:** ✅ Complete - All connections properly established and tested
