# Interview Session System - Complete Guide

## 🎯 Overview

The Interview Session system is a dedicated fullscreen interview experience with **mandatory system checks** before starting. All camera, microphone, and internet connections must be verified before the interview begins.

## 🚀 User Flow

### 1. **Setup Phase** (Pre-Interview)
User must complete ALL system checks before proceeding:

```
Mock Interview → Setup → Start Interview → Interview Session (Separate Page)
                                              ↓
                                        System Checks Screen
                                              ↓
                                        All Systems Ready?
                                              ↓
                                         Start Interview
```

### 2. **System Requirements Check**

**Mandatory Requirements:**
- ✅ Internet Connection: Must be stable
- ✅ Camera Access: Must grant permission and activate
- ✅ Microphone Access: Must grant permission
- ✅ Video Stream: Must be live and active

**Visual Indicators:**
- 🟢 Green = Ready (ok)
- 🔴 Red = Error
- 🟡 Yellow = Pending/Testing

### 3. **Start Interview Button States**

```javascript
// DISABLED (Gray) - System checks incomplete
disabled={!allSystemsReady || isTestingConnection}
"⚠️ Complete Checks First"

// ENABLED (Green) - All systems ready
enabled={allSystemsReady}
"🎬 Start Interview"
```

## 📡 API Integration

### Questions Endpoint

**Endpoint:** `GET /auth/api/interview/{interviewId}/questions/`

**Expected Response:**
```json
{
  "success": true,
  "questions": [
    {
      "id": 1,
      "text": "Question text here",
      "kind": "text" | "coding",
      "starterCode": "// For coding questions",
      "constraints": "Time/Space complexity",
      "examples": "Input/Output examples"
    }
  ]
}
```

**Fallback Behavior:**
If API returns HTML or fails, system automatically loads **mock questions** based on interview type:
- Technical: 6 coding & system questions
- Behavioral: 6 soft-skill questions  
- System Design: 6 architecture questions

### Error Handling

```javascript
// API returns HTML (404/500 error page)
if (!contentType.includes("application/json")) {
  // Load mock questions
  const mockQuestions = generateMockQuestions();
  setQuestions(mockQuestions);
}
```

## 🎬 Component Architecture

### State Management

```javascript
// Setup Phase
setupComplete: false          // Blocks interview until true
allSystemsReady: false        // Computed from connection status
isTestingConnection: false    // Shows loading state

// Connection Status
connectionStatus: {
  internet: "pending" | "ok" | "error",
  camera: "pending" | "ok" | "error",
  mic: "pending" | "ok" | "error",
  streaming: "pending" | "live" | "error"
}

// Interview Phase
videoStream: MediaStream      // Camera feed
isFaceRecognitionActive: true // Proctoring enabled
questions: []                 // Loaded questions
currentQuestion: 0            // Question index
```

### System Check Logic

```javascript
useEffect(() => {
  const isReady = 
    connectionStatus.internet === "ok" &&
    connectionStatus.camera === "ok" &&
    connectionStatus.mic === "ok" &&
    connectionStatus.streaming === "live" &&
    videoStream !== null;
  
  setAllSystemsReady(isReady);
}, [connectionStatus, videoStream]);
```

## 🔧 Connection Testing

### Test All Systems Function

```javascript
const testConnection = async () => {
  setIsTestingConnection(true);
  
  // 1. Test Internet
  await fetch("http://localhost:8000/auth/api/health/");
  
  // 2. Request Camera Access & Start Stream
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 1280 }, height: { ideal: 720 } }
  });
  setVideoStream(stream);
  
  // 3. Test Microphone
  const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  audioStream.getTracks().forEach(track => track.stop());
  
  setLastTestedAt(new Date());
  setIsTestingConnection(false);
};
```

### Camera Preview

Once camera access is granted:
```jsx
{videoStream && (
  <div className="camera-preview-setup">
    <video
      autoPlay
      muted
      srcObject={videoStream}
      className="setup-video-preview"
    />
  </div>
)}
```

## 🎨 UI Components

### Setup Screen Layout

```
┌─────────────────────────────────────┐
│      🎯 Interview Setup             │
│   Complete all system checks        │
├─────────────────────────────────────┤
│  Interview Details (Type, Diff...)  │
├─────────────────────────────────────┤
│  System Requirements Check          │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │
│  │ 🌐  │ │ 📹  │ │ 🎤  │ │ 📡  │  │
│  │ Net │ │ Cam │ │ Mic │ │Stream│  │
│  └─────┘ └─────┘ └─────┘ └─────┘  │
├─────────────────────────────────────┤
│      [Camera Preview Video]         │
├─────────────────────────────────────┤
│ [Cancel] [Test Systems] [Start]    │
├─────────────────────────────────────┤
│  Instructions & Tips                │
└─────────────────────────────────────┘
```

### Status Badge Colors

```css
.check-card.ok {
  background: #dcfce7;      /* Light green */
  border-color: #86efac;
}

.check-card.error {
  background: #fee2e2;      /* Light red */
  border-color: #fca5a5;
}

.check-card.pending {
  background: #fef3c7;      /* Light yellow */
  border-color: #fcd34d;
  animation: pulse 1s infinite;
}
```

## ⚙️ Backend Requirements

### Required API Endpoints

1. **Health Check** (Optional)
   ```
   GET /auth/api/health/
   Response: 200 OK
   ```

2. **Get Questions** (Required)
   ```
   GET /auth/api/interview/{interviewId}/questions/
   Headers: Authorization: Bearer {token}
   Response: { success: true, questions: [...] }
   ```

3. **Save Answer** (Required)
   ```
   POST /auth/api/interview/save-answer/
   Body: {
     interview_id: uuid,
     question_id: number,
     answer_text: string,
     code_solution: string
   }
   ```

4. **Submit Interview** (Required)
   ```
   POST /auth/api/interview/{interviewId}/submit/
   Body: {
     answers: {},
     codeAnswers: {},
     violationsCount: number,
     timeTaken: number
   }
   ```

5. **Save Proctoring Alert** (Required)
   ```
   POST /auth/api/interview/{interviewId}/alert/
   Body: {
     type: string,
     description: string,
     severity: "low" | "medium" | "high"
   }
   ```

## 🧪 Testing Checklist

### Pre-Interview Setup Testing

- [ ] Navigate to `/interview-session` with valid state
- [ ] Setup screen appears with system checks
- [ ] All checks show "pending" initially
- [ ] Click "Test All Systems" button
- [ ] Browser prompts for camera permission
- [ ] Browser prompts for microphone permission
- [ ] All status badges turn green (ok)
- [ ] Camera preview appears
- [ ] "Start Interview" button becomes enabled
- [ ] Click "Start Interview"
- [ ] Interview screen loads
- [ ] Questions appear

### During Interview Testing

- [ ] Timer counts down
- [ ] Face recognition panel visible
- [ ] Video stream active in sidebar
- [ ] Questions navigate with Previous/Next
- [ ] Answer text saves
- [ ] Code editor works (for coding questions)
- [ ] Voice input works
- [ ] Submit button appears on last question

### Error Handling Testing

- [ ] Deny camera permission → Shows error message
- [ ] Deny microphone permission → Shows error message
- [ ] No internet → Shows error banner
- [ ] API returns 404 → Loads mock questions
- [ ] Invalid interview ID → Shows error screen

## 🔒 Security & Permissions

### Browser Permissions Required

```javascript
// Camera
navigator.mediaDevices.getUserMedia({ video: true })

// Microphone  
navigator.mediaDevices.getUserMedia({ audio: true })

// Fullscreen
element.requestFullscreen()
```

### Permission Handling

```javascript
try {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  // Success
} catch (err) {
  if (err.name === "NotAllowedError") {
    setError("Camera access denied. Please allow permissions.");
  }
}
```

## 📱 Responsive Design

### Desktop (> 768px)
- 2-column grid (checks grid)
- Full camera preview
- 3-button layout

### Mobile (< 768px)
- Single column layout
- Smaller camera preview
- Stacked buttons

## 🎯 Key Features

✅ **Mandatory System Checks** - Cannot start without passing all checks
✅ **Live Camera Preview** - See yourself before starting
✅ **Clear Status Indicators** - Visual feedback for each system
✅ **Error Handling** - Graceful degradation with mock questions
✅ **Fullscreen Mode** - Immersive interview experience
✅ **Face Recognition** - Proctoring enabled after setup
✅ **Audio/Video Recording** - Full interview capture
✅ **Voice Input** - Speech-to-text for answers
✅ **Progress Tracking** - Question counter and progress bar
✅ **Auto-Submit** - When timer expires

## 📝 Common Issues & Solutions

### Issue: "Camera access denied"
**Solution:** Browser must grant permission. Check browser settings.

### Issue: "Questions not loading"
**Solution:** System automatically loads mock questions as fallback.

### Issue: "Start button disabled"
**Solution:** All 4 system checks must pass (green checkmarks).

### Issue: "Video preview not showing"
**Solution:** Ensure camera is not in use by another application.

### Issue: "Unexpected token '<', "<!DOCTYPE"..."
**Solution:** API returning HTML instead of JSON. System uses mock questions.

## 🚀 Deployment Checklist

- [ ] Backend API endpoints implemented
- [ ] CORS configured for frontend domain
- [ ] Database models created (Interview, Question, Alert)
- [ ] Camera/mic permissions configured in browser
- [ ] HTTPS enabled (required for getUserMedia)
- [ ] Fullscreen API enabled
- [ ] WebRTC supported browser (Chrome, Firefox, Safari)

## 📚 Related Files

- **Component:** `src/pages/InterviewSession/InterviewSession.jsx`
- **Styles:** `src/pages/InterviewSession/InterviewSession.css`
- **Router:** `src/App.jsx` (route: `/interview-session`)
- **Face Detection:** `src/components/FaceRecognition.jsx`

---

**Last Updated:** February 6, 2026
**Version:** 2.0 (Mandatory System Checks)
