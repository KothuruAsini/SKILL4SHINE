# 🔄 Interview System Flow - Complete Diagram

## 📊 Complete Interview Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER STARTS INTERVIEW                     │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              INITIALIZATION (Frontend)                       │
│  ┌────────────────────────────────────────────────────┐    │
│  │ ✅ Start Camera (videoStream)                       │    │
│  │ ✅ Start Microphone (voice recognition)             │    │
│  │ ✅ Start Face Detection (every 1 second)            │    │
│  │ ✅ Start Recording (MediaRecorder)                  │    │
│  │ ✅ Fetch Questions from Backend                     │    │
│  │ ✅ AI Speaks First Question (speechSynthesis)       │    │
│  └────────────────────────────────────────────────────┘    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  INTERVIEW IN PROGRESS                       │
│                                                              │
│  ┌──────────────────────────────────────────────┐          │
│  │  AI speaks question                           │          │
│  │         ↓                                     │          │
│  │  User speaks/types answer                     │          │
│  │         ↓                                     │          │
│  │  Voice → Text (live transcript)               │          │
│  │         ↓                                     │          │
│  │  Answer saved to state                        │          │
│  └──────────────────────────────────────────────┘          │
│                                                              │
│  PARALLEL PROCESSES:                                         │
│  ┌────────────────────────────────────┐                    │
│  │ Face Detection Loop (every 1s)     │                    │
│  │   ↓                                │                    │
│  │ Check brightness & position        │                    │
│  │   ↓                                │                    │
│  │ If face NOT detected:              │                    │
│  │   • Alert user                     │                    │
│  │   • Increment violations           │                    │
│  │   • Block next question ✅         │                    │
│  │   • If 3 violations → Auto-submit  │                    │
│  └────────────────────────────────────┘                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              USER CLICKS "NEXT QUESTION"                     │
│                                                              │
│  Face Detection Check:                                       │
│  ┌────────────────────────────────────────────────┐        │
│  │ Is face detected? (faceDetectionStatus ✅)     │        │
│  │                                                 │        │
│  │ YES ✅                    │ NO ❌               │        │
│  │   ↓                       │   ↓                │        │
│  │ Allow next question       │ Block + Alert       │        │
│  │ Mark empty answer as ""   │ User must fix       │        │
│  │ AI speaks next question   │                     │        │
│  └────────────────────────────────────────────────┘        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│            USER SUBMITS INTERVIEW (or Auto-Submit)           │
│                                                              │
│  CLEANUP - STOP EVERYTHING: ✅                              │
│  ┌────────────────────────────────────────────────┐        │
│  │ 1. Stop video stream (camera light OFF)        │        │
│  │ 2. Stop screen sharing                          │        │
│  │ 3. Stop voice recognition (microphone)          │        │
│  │ 4. Stop face detection interval                 │        │
│  │ 5. Stop media recorder                          │        │
│  │ 6. Stop speech synthesis (AI stops speaking) ✅ │        │
│  │ 7. Reset all states                             │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  Console Log: "✅ All interview resources cleaned up"       │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              SUBMIT TO BACKEND (POST request)                │
│                                                              │
│  Data Sent:                                                  │
│  ┌────────────────────────────────────────────────┐        │
│  │ • answers: { question_id: "answer text", ... } │        │
│  │ • codeAnswers: { question_id: "code", ... }    │        │
│  │ • violationsCount: 2                            │        │
│  │ • criticalViolations: 1                         │        │
│  │ • timeTaken: 1850 (seconds)                     │        │
│  │ • autoSubmitted: false                          │        │
│  └────────────────────────────────────────────────┘        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                 BACKEND PROCESSING                           │
│                                                              │
│  Step 1: Save Answers to Database                           │
│  ┌────────────────────────────────────────────────┐        │
│  │ For each answer in request:                     │        │
│  │   • Create/Update InterviewQuestion object      │        │
│  │   • Save answer_text                            │        │
│  │   • Save code_solution (if coding question)     │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  Step 2: Calculate Score                                     │
│  ┌────────────────────────────────────────────────┐        │
│  │ For each question:                              │        │
│  │   • Get answer_text                             │        │
│  │   • Call evaluate_answer_quality()              │        │
│  │                                                  │        │
│  │     if not answer_text or not answer_text.strip():│      │
│  │       return 0  ← Empty answer = 0 marks ✅     │        │
│  │                                                  │        │
│  │   • Base score: 30                              │        │
│  │   • + Word count bonus (5-50 words)             │        │
│  │   • + Keywords bonus                            │        │
│  │   • + Technical terms bonus                     │        │
│  │   • Max: 100 points per question                │        │
│  │                                                  │        │
│  │ Average all question scores                     │        │
│  │ - Violation penalty (5 pts each)                │        │
│  │ - Critical violation penalty (10 pts each)      │        │
│  │ = Final Score (0-100)                           │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  Step 3: Generate Feedback                                   │
│  ┌────────────────────────────────────────────────┐        │
│  │ • Recommendation (strong_hire, hire, etc.)      │        │
│  │ • Strengths (based on answer analysis)          │        │
│  │ • Weaknesses (areas to improve)                 │        │
│  │ • Suggestions (personalized tips)               │        │
│  └────────────────────────────────────────────────┘        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  RESPONSE TO FRONTEND                        │
│                                                              │
│  {                                                           │
│    "success": true,                                          │
│    "results": {                                              │
│      "score": 68,                                            │
│      "completionRate": 83,                                   │
│      "answeredQuestions": 5,                                 │
│      "totalQuestions": 6,                                    │
│      "timeTaken": 1850,                                      │
│      "recommendation": "hire",                               │
│      "strengths": [                                          │
│        "Clear explanations",                                 │
│        "Good technical depth"                                │
│      ],                                                      │
│      "weaknesses": [                                         │
│        "Some questions skipped" ← Empty answers ✅          │
│      ],                                                      │
│      "violations": 2,                                        │
│      "criticalViolations": 1,                                │
│      "feedback": "..."                                       │
│    }                                                         │
│  }                                                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│               NAVIGATE TO RESULTS PAGE                       │
│                                                              │
│  Display:                                                    │
│  • Score with circular progress                             │
│  • Completion rate                                           │
│  • Time taken                                                │
│  • Strengths & Weaknesses                                    │
│  • Detailed feedback                                         │
│  • Proctoring violations                                     │
│  • Recommendation                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                VIEW IN PAST INTERVIEWS                       │
│                                                              │
│  GET /auth/api/interview/past/?username=user                │
│                                                              │
│  Returns list of all completed interviews:                   │
│  • Interview type & difficulty                              │
│  • Score & recommendation                                    │
│  • Date & time                                               │
│  • Violations count                                          │
│  • Questions answered vs total                               │
│                                                              │
│  Can click to view full details:                             │
│  GET /auth/api/interview/past/{id}/?username=user           │
│                                                              │
│  Returns complete transcript with Q&A pairs ✅              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Key Decision Points

### **Decision 1: Allow Next Question?**
```
Face detected? 
  ├─ YES ✅ → Proceed to next question
  └─ NO ❌ → Block + Alert "Face not detected"
```

### **Decision 2: Stop Interview?**
```
Critical Violations ≥ 3?
  ├─ YES ✅ → Auto-submit interview
  └─ NO ❌ → Continue interview
```

### **Decision 3: Score Empty Answer?**
```
Is answer_text empty or whitespace?
  ├─ YES ✅ → Return 0 points
  └─ NO ❌ → Calculate score (30-100 points)
```

---

## 🔍 Example Scenario

### **User Takes Interview:**

1. **Start:** Camera/mic/AI start ✅
2. **Q1:** "Explain closures"
   - User answers: 50 words → 75 points
3. **Q2:** "REST vs GraphQL"
   - User answers: 30 words → 60 points
4. **Q3:** "Optimize query"
   - User SKIPS → **0 points** ✅
5. **Q4:** "Palindrome code"
   - User turns face away
   - Violation logged
   - User can't click next until face returns
   - User answers: 40 words → 70 points
6. **Q5:** "SOLID principles"
   - User SKIPS → **0 points** ✅
7. **Q6:** "State management"
   - User answers: 25 words → 55 points

### **Backend Calculation:**
```
Question scores: [75, 60, 0, 70, 0, 55]
Average: (75+60+0+70+0+55) / 6 = 43.33%

Violations: 1 regular → -5 points
Final: 43.33 - 5 = 38.33% → Rounded to 38%

Empty questions: 2 out of 6 (33% skipped)
```

### **Result:**
- **Score:** 38%
- **Recommendation:** "no_hire"
- **Feedback:** "Fair performance with a score of 38%. You answered 4 out of 6 questions. Note: 1 proctoring violation was recorded. Review the detailed feedback below to improve your performance."
- **Weaknesses:** 
  - "Some questions were skipped - try to answer all questions"
  - "Review answers to ensure technical accuracy"

---

## ✅ All Features Working

| Feature | Status | Details |
|---------|--------|---------|
| **Stop All Media on Submit** | ✅ Working | Camera, mic, AI, recording all stop |
| **0 Marks for Empty Answer** | ✅ Working | Backend returns 0 for empty/null answers |
| **Face Detection Blocks Next** | ✅ Working | Can't proceed without face detected |
| **Auto-Stop After 3 Violations** | ✅ Working | Interview auto-submits |
| **Past Interviews Display** | ✅ Working | Full history with transcripts |
| **Scoring with Penalties** | ✅ Working | Violations reduce final score |

---

**System Status:** 🟢 **FULLY OPERATIONAL**

**Last Updated:** February 7, 2026
