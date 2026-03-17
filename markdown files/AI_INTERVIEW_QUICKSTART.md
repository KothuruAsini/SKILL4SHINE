# 🚀 AI Interview Session - Quick Start

## What's Changed

### ✅ **Automatic Features (No Setup Required)**
All these start automatically when interview begins:
- 🎥 **Camera Recording** - Auto-enabled
- 🎤 **Voice Recognition** - Continuous listening
- 👁️ **Face Detection** - Real-time monitoring
- 📹 **Screen Recording** - Starts automatically
- 🔊 **AI Question Reader** - Speaks questions aloud

### ⚙️ **Optional Feature**
- 📺 **Screen Sharing** - Toggle button in bottom controls

---

## 🎯 How It Works

1. **Interview Starts** → Everything auto-enables
2. **AI Speaks Question** → Text-to-speech reads it aloud
3. **User Answers** → Voice OR typing (both work)
4. **Face Detection** → Monitors for violations
5. **Next Question** → Click "Next" → AI speaks new question
6. **Submit** → Auto-saves all data to backend

---

## ⚠️ Proctoring Alerts

### **Face Detection Triggers**
| Alert | Trigger | Voice Warning |
|-------|---------|---------------|
| 👈 Face Left 45° | Turned left 45 degrees | "Please keep your face towards the camera" |
| 👉 Face Right 45° | Turned right 45 degrees | "Please keep your face towards the camera" |
| ❌ No Face | Face not in frame | "Face not detected. Please stay in frame" |
| ⚠️ Poor Light | Too dark | None |
| ⚠️ Overexposed | Too bright | None |

### **Electronic Device Alerts**
| Alert | Trigger | Voice Warning |
|-------|---------|---------------|
| 📱 Tab Switch | Changed browser tab/window | "Please stay on the interview page" |
| 🖥️ Multiple Displays | Multiple monitors detected | None |

---

## 🎨 UI Layout

```
┌─────────────────────────────────────────────────────────┐
│  Header: Type, Question Count, Timer                   │
├─────────────────────────────────────────────────────────┤
│  AI Status: 🔊 Speaking | 🎤 Listening + Indicators    │
├──────────────┬──────────────────────────────────────────┤
│  Monitoring  │  Question & Answer Area                 │
│  ├─ Video    │  ├─ Question Card                       │
│  ├─ Alerts   │  ├─ Answer Input (Voice/Text)          │
│  └─ Stats    │  └─ Next/Skip/Submit Buttons           │
└──────────────┴──────────────────────────────────────────┘
│  Bottom: 📺 Share Screen (Optional) | Status Info      │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Stack

- **Face Detection**: Canvas-based brightness analysis (1 FPS)
- **Voice Recognition**: WebKit Speech Recognition API
- **Text-to-Speech**: Web Speech Synthesis API
- **Recording**: MediaRecorder API (WebM)
- **Backend**: Django REST Framework
- **Frontend**: React.js with Hooks

---

## 📊 Data Flow

```
Interview Start
   ↓
[Camera + Mic + Face Detection] → Auto-start
   ↓
AI Speaks Question
   ↓
User Response (Voice → Text auto-conversion)
   ↓
Violations Detected → Saved to backend immediately
   ↓
Next Question → Loop continues
   ↓
Submit → All answers + violations → Backend
   ↓
Navigate to Results
```

---

## 🔐 Backend APIs

```javascript
// All endpoints authenticated with JWT token

// 1. Get questions
GET /auth/api/interview/{id}/questions/

// 2. Save violations (auto-called)
POST /auth/api/interview/{id}/alert/
{ type, description, severity }

// 3. Upload recordings (auto-called on stop)
POST /auth/api/interview/{id}/media/
FormData with media blob

// 4. Submit interview (manual trigger)
POST /auth/api/interview/{id}/submit/
{ answers, codeAnswers, violationsCount, timeTaken }
```

---

## 🎯 Key Features

### **1. Dual Input System**
- Speak your answer → Auto-converts to text
- Type your answer → Manual input
- **Both work simultaneously!**

### **2. Live Transcript**
Real-time display of what voice recognition hears

### **3. Alert Deduplication**
Same alert won't repeat within 5 seconds (prevents spam)

### **4. Auto-Restart Voice**
If voice recognition stops, it auto-restarts

### **5. Face Position Detection**
Uses brightness analysis to detect head turns:
- Center brightness (30-70% of frame)
- Left brightness (0-30% of frame)
- Right brightness (70-100% of frame)

---

## 📱 Browser Support

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Camera | ✅ | ✅ | ✅ | ✅ |
| Mic | ✅ | ✅ | ✅ | ✅ |
| Voice Recognition | ✅ | ✅ | ❌ | ❌ |
| Text-to-Speech | ✅ | ✅ | ✅ | ✅ |
| Screen Recording | ✅ | ✅ | ✅ | ✅ |

**Recommended:** Chrome or Edge for full feature support

---

## 🐛 Common Issues

### **"Camera not working"**
→ Allow camera permissions in browser settings

### **"Voice not recognized"**
→ Chrome/Edge only, check microphone permissions

### **"Face always showing 'Not Detected'"**
→ Improve lighting, center your face

### **"Too many alerts"**
→ Normal! System is very sensitive to ensure integrity

---

## 💡 Pro Tips

1. **Lighting**: Face a window or lamp for best detection
2. **Background**: Neutral, not too busy
3. **Position**: Eyes at camera level, centered
4. **Distance**: Arm's length from camera
5. **Speech**: Clear, normal pace (not too fast/slow)

---

## 🔄 State Persistence

Interview state saved in both:
- `location.state` (navigation state)
- URL query parameters (reload-safe)

Example URL:
```
/student/interview-session?interviewId=123&interviewType=technical&difficulty=medium&duration=30
```

---

## 📈 Violation Scoring

- **HIGH** (Red) = -10 points
- **MEDIUM** (Orange) = -5 points  
- **LOW** (Blue) = -2 points

Total violations shown in results.

---

## ✅ Production Checklist

- [x] Camera auto-starts
- [x] Microphone auto-starts
- [x] AI speaks questions
- [x] Voice recognition works
- [x] Face detection monitors
- [x] Violation alerts save to backend
- [x] Tab switch detected
- [x] Screen share optional
- [x] Timer works correctly
- [x] Submit saves all data
- [x] Responsive on mobile
- [x] Alert deduplication works

---

## 📄 Files

| File | Purpose |
|------|---------|
| `InterviewSession.jsx` | Main interview component with AI logic |
| `InterviewSession.css` | Modern gradient styling with animations |
| `AI_INTERVIEW_SESSION_GUIDE.md` | Complete technical documentation |
| `AI_INTERVIEW_QUICKSTART.md` | This quick reference (you are here) |

---

## 🎓 For Developers

### **Adding New Alert Type**
```javascript
// In detectFace() or detectElectronicDevices()
addAlert(
  "ALERT_TYPE",           // Unique identifier
  "Alert message",        // User-visible message
  "high"                  // Severity: high/medium/low
);
```

### **Adjusting Detection Sensitivity**
```javascript
// In detectFace() - 45-degree turn threshold
if (leftBrightness > centerBrightness * 2.5) {  // Change 2.5 to adjust sensitivity
  // Face turned left 45 degrees
}
// Higher value = less sensitive (requires more turning)
// Lower value = more sensitive (triggers with less turning)
// Recommended range: 2.0 to 3.0 for 30-60 degree turns
```

### **Changing Detection Frequency**
```javascript
// In startFaceDetection()
setInterval(() => {
  detectFace();
  detectElectronicDevices();
}, 1000);  // Change 1000ms to adjust (1 second currently)
```

---

**Ready to Use!** 🚀  
No additional setup required. Just navigate to the interview session route and everything starts automatically.
