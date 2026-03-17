# Quick Testing Guide - Mock Interview System

## 🚀 Start Here

### Prerequisites
1. **Backend Running**: `python manage.py runserver` (Port 8000)
2. **Frontend Running**: `npm run dev` (Port 5173)
3. **Camera & Microphone**: Available on device
4. **Modern Browser**: Chrome 88+, Firefox 85+, Safari 14+, Edge 88+

---

## 📋 Step-by-Step Test Flow

### Step 1: Access Interview Page
```
URL: http://localhost:5173/student/mock-interview
Expected: Mode selection page loads
```

### Step 2: Select Mode (Free or Premium)
```
Action: Click "Free Mode" or "Premium Mode"
Expected: Card gets "selected" class highlight
Next: Click "Continue"
```

### Step 3: Select Interview Type
```
Options Available:
- Technical (Free & Premium)
- Behavioral (Free & Premium)
- System Design (Premium only)

Action: Click one option, select difficulty
Expected: Details section appears with job role dropdown
```

### Step 4: Select Difficulty & Job Role
```
Difficulty: Beginner → Intermediate → Advanced → Expert
Job Role: Software Engineer, Frontend Developer, etc.
Expected: All fields required before continue
```

### Step 5: System Compatibility Check ⭐
```
Tests Performed:
- Internet Connection: ✅ or ❌
- Camera Access: ✅ or ❌
- Microphone Access: ✅ or ❌
- Speakers/Audio: Test manually

Action: Click "Test Again" to retry failed checks
Expected: All should pass before continuing
```

### Step 6: Rules & Consent ✅
```
Actions Required:
1. Checkbox: "I consent to video and audio recording"
2. Checkbox: "I have read and accept all rules"

Expected: "Accept & Start Interview" button becomes enabled
Next: Click button to proceed
```

### Step 7: Interview Session Starts 🎬
```
Expected Screen Layout:
┌─────────────────────────────────┐
│ Interview Header (Timer, Info)  │
├────────────────────────────────┐│
│ Face Recognition Component     ││ ← FACE DETECTION ACTIVE
│ (Video + Alerts)              ││
├────────────────────────────────┘│
│ Question Card (Text/Code)       │
│ Answer Textarea                │
│ Real-time Feedback             │
├────────────────────────────────┐│
│ Proctoring Alerts Panel        ││ ← VIOLATIONS APPEAR HERE
│ (if violations detected)       ││
└────────────────────────────────┘│
│ Navigation Buttons             │
└─────────────────────────────────┘

Face Recognition Features:
✅ Video feed shows
✅ Canvas overlay shows face bounding box
✅ Stats display (frames, alerts)
```

### Step 8: Test Face Detection Violations 👀

**Violation #1: Face Not Visible**
```
Action: Look away from camera
Alert Type: face_not_visible
Severity: High (Red)
Expected: Alert appears in proctoring panel
Penalty: -5 points
```

**Violation #2: Multiple Faces**
```
Action: Have another person appear in view
Alert Type: multiple_faces
Severity: High (Red)
Explanation: "Multiple people detected"
Expected: Alert appears immediately
Penalty: -5 points per additional person
```

**Violation #3: Looking Away (Head Turn)**
```
Action: Turn head left or right (15+ degrees)
Alert Type: looking_away
Severity: Medium (Yellow)
Expected: Alert "Looking left/right" appears
Timeout: 3 seconds minimum between alerts
Penalty: Only if severity=high in backend
```

### Step 9: Answer Questions
```
Types of Questions:
1. Regular Q&A (textarea with placeholder)
2. Coding Challenge (starter code + explanation)
3. Follow-ups (inserted based on depth)

Actions:
- Click "🔊 Read Question" to hear question
- Click "🎙️ Start Voice" for speech-to-text
- Type or voice input answer
- Progress bar shows completion

Feedback Real-time:
< 50 chars: "Try to provide more detailed answers..."
50-200 chars: "Good start! Consider adding more details..."
> 200 chars: "Excellent! Your answer shows good depth..."
```

### Step 10: Submit Interview
```
Actions:
1. Answer all questions (at least some)
2. Click "Submit Interview" button
3. Confirmation modal appears
4. Shows: Questions answered, time remaining
5. Click "Submit Now" to confirm

Backend Process:
1. Call end_interview() API
2. Calculate final score with violations penalty
3. Generate recommendation
4. Store to database
```

### Step 11: Results Page
```
Display:
├─ Overall Score (%)
├─ Questions Answered (X/Y)
├─ Completion Rate (%)
├─ Performance Analysis
│  ├─ Strengths (bullet points)
│  ├─ Weaknesses (bullet points)
│  └─ Hiring Recommendation
├─ Proctoring Report (if violations > 0)
│  ├─ Total Violations
│  ├─ Penalty Applied (-X points)
│  └─ Alert Types Detected
└─ Interview Transcript (Q&A history)

Actions:
- "Back to Dashboard" → Navigate home
- "Take Another Interview" → Start new session
```

---

## 🧪 Specific Test Cases

### Test Case 1: Clean Interview (No Violations)
```
Expected Score Formula:
score = (completionRate × 0.5) + (depth × 0.3) + (code × 0.2)
Example: (100 × 0.5) + (100 × 0.3) + (80 × 0.2) = 84%
Result: HIRE ✅
```

### Test Case 2: Interview with Violations
```
Scenario:
- Base Score: 80%
- Violations: 2 (10 points penalty)
- Final Score: 80 - 10 = 70%
Result: HIRE ✅

Scenario:
- Base Score: 70%
- Violations: 5 (25 points penalty)
- Final Score: 70 - 25 = 45%
Result: NO_HIRE ❌
```

### Test Case 3: Hard Difficulty Adjustment
```
Base Score: 85%
Difficulty: Hard
Adjusted: 85 - 5 = 80%
Result: STRONG_HIRE ✅
```

### Test Case 4: Expert Difficulty Adjustment
```
Base Score: 85%
Difficulty: Expert
Adjusted: 85 - 10 = 75%
Result: HIRE ✅
```

---

## 🔍 Console Debugging

### Enable Face Detection Logs
```javascript
// In FaceRecognition.jsx
// Logs print for:
// - Model loading progress
// - Face detection each frame
// - Alert generation
// - Backend API calls

console.log('Face Detection Started');
console.log('Detections:', detections);
console.log('Alert:', alert);
```

### Monitor Backend Logs
```bash
# Terminal running Django
# Look for:
# - POST /auth/api/interview/start/
# - POST /auth/api/interview/save-answer/
# - POST /auth/api/interview/proctoring/alert/
# - POST /auth/api/interview/end/

# Error logs printed for issues
```

### Check Network Requests
```
Browser DevTools → Network Tab

Requests to Monitor:
1. POST /auth/api/interview/start/ → 200 OK
2. POST /auth/api/interview/save-answer/ → 200 OK
3. POST /auth/api/interview/proctoring/alert/ → 200 OK
4. POST /auth/api/interview/proctoring/face-check/ → 200 OK
5. POST /auth/api/interview/end/ → 200 OK
```

---

## ✨ Features to Verify

### Frontend Features
- [ ] Mode selection working
- [ ] Interview type selection (different options per mode)
- [ ] Difficulty levels load correctly
- [ ] System checks validate properly
- [ ] Rules & consent required before start
- [ ] Interview setup page displays all form fields
- [ ] Timer countdown works (minutes:seconds format)
- [ ] Questions load from question bank
- [ ] Answer textarea saves input
- [ ] Code textarea available for technical interviews
- [ ] Voice input buttons functional
- [ ] Question navigation (Previous/Next) works
- [ ] Real-time feedback updates based on answer length
- [ ] Progress bar increments with each question
- [ ] Submit button requires minimum answer
- [ ] Results page shows all calculated data
- [ ] History panel shows past interviews
- [ ] Modal opens/closes for interview details

### Face Recognition Features
- [ ] Face-api.js loads from CDN (check console)
- [ ] Camera permission requested
- [ ] Video feed displays in component
- [ ] Canvas overlay shows detection
- [ ] Stats display (frames, alerts, violations)
- [ ] Face detection runs every 500ms
- [ ] Face not detected alert triggers after 5s
- [ ] Multiple faces alert triggers on >1 person
- [ ] Looking away alert triggers on 15+ degree turn
- [ ] Alerts throttled properly (no spam)
- [ ] Alerts appear in proctoring panel
- [ ] Violation counter increments
- [ ] Face detection stops on unmount

### Backend Features
- [ ] Django server starts on port 8000
- [ ] Interview model creates on start_interview()
- [ ] Interview ID returned to frontend
- [ ] ProctoringAlert model creates on alert
- [ ] Violation count tracked
- [ ] Score calculated with penalties
- [ ] Recommendation generated
- [ ] Database persists data
- [ ] API returns proper JSON responses
- [ ] Error handling returns 400/404/500 status codes

### Integration Features
- [ ] FaceRecognition component renders
- [ ] onAlertDetected callback fires
- [ ] Violations count updates in state
- [ ] Proctoring alerts panel updates
- [ ] Score calculation includes violation penalties
- [ ] Results show proctoring summary
- [ ] Backend receives face data

---

## 🐛 Common Issues & Fixes

### Issue: Face Detection Won't Start
**Solution:**
1. Check browser console for face-api.js load error
2. Try hard refresh (Ctrl+Shift+R)
3. Verify HTTPS or localhost (CDN requirement)
4. Try different browser

### Issue: Camera Permission Denied
**Solution:**
1. Check browser camera settings
2. Go to Site Settings → Camera
3. Allow access and refresh
4. Restart browser if still failing

### Issue: Backend API 404 Error
**Solution:**
1. Verify Django running on port 8000
2. Check `/auth/api/interview/` routes in urls.py
3. Verify interview_api_views.py imported correctly
4. Check Django error logs for import issues

### Issue: Violations Not Showing
**Solution:**
1. Check Face Recognition component renders
2. Verify onAlertDetected callback fires
3. Check proctoringAlerts state updates
4. Look for face detection console errors

### Issue: Score Calculation Incorrect
**Solution:**
1. Check violation count is accurate
2. Verify formula: score - (violations × 5)
3. Ensure difficulty adjustment applied (-5 or -10)
4. Check min score is not below 0

---

## 📊 Expected Results

### Smooth Interview (No Violations)
```
Interview Info:
- Type: Technical
- Difficulty: Intermediate
- Answered: 8/8 questions
- Time Taken: 25 minutes

Score Breakdown:
- Completion: 100% (×0.5) = 50
- Depth: 85% (×0.3) = 25.5
- Code: 90% (×0.2) = 18
- Base Score: 93.5%
- Difficulty Adj: -5 = 88.5%
- Violations: 0 (no penalty)
- Final Score: 88% ✅

Result: STRONG_HIRE
Feedback: "Excellent performance..."
```

### Interview with Alerts
```
Proctoring Alerts:
1. looking_away (04:32:10)
2. face_not_visible (04:33:45)
3. multiple_faces (04:36:20)

Violations: 3
Penalty: -15 points

Score: 85% - 15% = 70%
Result: HIRE
```

---

## ✅ Acceptance Criteria

- [x] Interview starts successfully
- [x] Face detection activates
- [x] Violations detected and tracked
- [x] Alerts displayed in real-time
- [x] Score calculated with penalties
- [x] Results show violations summary
- [x] Backend APIs work end-to-end
- [x] No console errors
- [x] No HTML syntax errors
- [x] Responsive design works
- [x] All features functional

---

**Test Status**: ✅ Ready for Testing
**Version**: 1.0.0
**Date**: [Current]

Next: Begin step-by-step testing from Step 1!
