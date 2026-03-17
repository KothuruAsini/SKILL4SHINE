# AI-Powered Interview Platform - System Architecture

## 1. Pre-Interview Identity Validation Phase

### Face Recognition & Identity Confirmation
- **Technology**: MediaPipe Face Detection + FaceNet embeddings for known candidate verification
- **Process**:
  1. Capture candidate's face from camera
  2. Generate face embedding (unique digital fingerprint)
  3. Compare against registered face profile in database
  4. Verify single person only (no multiple faces)
  5. Lock session to identified candidate
- **Security**:
  - Flag session if face disappears >3 seconds
  - Auto-pause if multiple faces detected
  - Prevent interview start until identity confirmed
  
---

## 2. Interview Session Setup & Environment

### Pre-Interview Checks
- [x] Camera access & video stream live
- [x] Microphone audio levels acceptable
- [x] Internet optional (with fallback questions)
- [ ] Face recognition confirmed
- [ ] Screen recording permissions
- [ ] System monitoring enabled

### Full-Screen Proctored Environment
- **Video Capture**: Webcam feed continuously recorded
- **Screen Capture**: Full screen recording with timestamps
- **Audio Capture**: Microphone input recorded + analyzed
- **System Monitoring**: Browser/tab activity, window focus, clipboard access
- **AI Indicator**: Visible "Recording" badge in corner

---

## 3. Interview Flow & Questioning (10-Second Response Window)

### AI Interviewer Behavior
```
Question Asked (TTS - text-to-speech human voice)
  ↓
10-Second Response Window Opens
  ↓
Candidate Speaks (speech-to-text captures response)
  ↓
Response Evaluated (NLP + ML scoring)
  ↓
Next Question OR Timeout Handler
```

### Response Timeout Logic
- **First timeout**: Auto-skip to next question
- **Second consecutive timeout**: Voice alert ("Are you there?") + continue
- **Third consecutive timeout**: Flag for review, continue with warning

### Voice Input Capturing
- Start listening immediately after question TTS completes
- WebSpeech API for speech-to-text
- Auto-stop after 30 seconds or silence detected
- Store audio clip + transcript for proctoring review

---

## 4. Answer Evaluation Engine (NLP/ML)

### Semantic Similarity Matching Framework
```
Candidate Response → Preprocessing → Feature Extraction → Scoring
                          ↓               ↓                  ↓
                    Tokenization    Embeddings (BERT)    0-100 marks
                    Lemmatization   Similarity Matrix    Full/Partial/Zero
                    Stopword removal Keyword match
                                     Intent detection
```

### Scoring Components
1. **Relevance Score** (40%): Does response match question intent?
   - BERT embeddings for semantic similarity
   - Expected answer template matching
   
2. **Keyword Coverage** (30%): Required concepts mentioned?
   - TF-IDF keyword extraction
   - Must-have vs nice-to-have keywords
   
3. **Completeness** (20%): Is answer thorough enough?
   - Word count analysis
   - Concept coverage % of expected answer
   
4. **Clarity & Structure** (10%): Is response well-articulated?
   - Grammar/syntax scoring
   - Coherence analysis

### Mark Assignment
- **0-40**: Irrelevant/off-topic → 0 marks
- **41-60**: Partially correct → 50% of marks
- **61-85**: Mostly correct → 75% of marks
- **86-100**: Excellent match → 100% marks
- **Skipped**: No response → 0 marks

---

## 5. Real-Time Proctoring & Anomaly Detection

### Vision-Based Monitoring
- **Face Detection Continuous**: Ensure candidate present and visible
- **Gaze Direction**: Check if looking at camera (±30° tolerance)
- **Hand Movement**: Detect suspicious hand movements (reaching for phone, etc.)
- **Head Position**: Alert if head missing from frame >2 seconds
- **Object Detection**: Identify phones, books, other devices

### Audio-Based Monitoring
- **Background Speech Detection**: Identify voices from others in room
- **White Noise Analysis**: Detect unusual background sounds (rustling, keyboard clicks)
- **Volume Spikes**: Flag sudden loud noises
- **Keywords Detection**: Flag suspicious phrases ("Can you help?", "What's the answer?", etc.)

### System Activity Monitoring
- **Tab Switching**: Alert if browser tab changed
- **Copy/Paste**: Flag suspicious clipboard activity
- **Screen Focus**: Pause recording if window loses focus >5 seconds
- **Device Plugging**: Detect external devices connected

### Alert System
- **Level 1 (Warning)**: Visual warning shown to candidate
- **Level 2 (Alert)**: Voice notification + popup warning
- **Level 3 (Violation)**: Documented in session, continues with flag
- **Level Max**: Auto-terminate after 3+ aggregated violations

### Proctoring Events Logged
```json
{
  "timestamp": "2026-02-06T10:30:45Z",
  "event_type": "multiple_faces_detected",
  "severity": "high",
  "details": "2 faces detected instead of 1",
  "action_taken": "session_paused"
}
```

---

## 6. Post-Interview Data Processing

### Evaluation Report Generation
```
Completed Interview Session
  ├── Question-by-Question Analysis
  │   ├── Score per question
  │   ├── Relevance breakdown
  │   ├── Time taken
  │   └── Confidence score
  ├── Overall Performance
  │   ├── Total score (0-100)
  │   ├── Recommendation (Strong Hire / Hire / Lean Hire / No Hire)
  │   ├── Strengths identified (3-5 key strengths)
  │   └── Weaknesses identified (3-5 areas to improve)
  ├── Communication Analysis
  │   ├── Clarity score
  │   ├── Confidence level
  │   ├── Response time analysis
  │   └── Filler words detected
  ├── Behavioral Signals
  │   ├── Proctoring violations
  │   ├── Eye contact patterns
  │   ├── Stress indicators
  │   └── Engagement level
  └── Data Storage
      ├── Full video recording
      ├── Full transcript (Q&A pairs)
      ├── Screen recording
      ├── Face recognition frames
      ├── Audio clip per answer
      ├── Detailed scoring JSON
      └── Timestamps & metadata
```

### Interview History System (Premium Feature)
- Store all interview data in `InterviewHistory` model
- Filterable by date, type, difficulty, score
- Replay capability with synchronized transcript + video
- Downloadable PDF reports
- Progress tracking over time (improvement graphs)
- Comparative analysis (similar interview type trends)

---

## 7. Database Schema Extensions

### New Models Required
```python
class FaceRecognition(models.Model):
    # Store face embeddings for authorized candidates
    user = ForeignKey(User)
    face_embedding = BinaryField()  # Vector of face features
    reference_image = ImageField()   # Proof image
    enrolled_at = DateTimeField()
    
class InterviewQuestion(models.Model):
    # Store questions with expected answers & keywords
    interview_type = CharField()
    difficulty = CharField()
    question_text = TextField()
    expected_answer = TextField()  # Template answer
    keywords = JSONField()  # Required keywords
    scoring_rubric = JSONField()  # Scoring criteria
    
class InterviewSession(models.Model):
    # Detailed session tracking
    interview = ForeignKey(Interview)
    session_id = UUIDField()  # Unique per attempt
    start_time = DateTimeField()
    end_time = DateTimeField()
    face_verified = BooleanField()  # Identity confirmed?
    verified_at = DateTimeField()
    
class AnswerEvaluation(models.Model):
    # Per-question scores & analysis
    session = ForeignKey(InterviewSession)
    question_number = IntegerField()
    candidate_answer = TextField()
    audio_recording = FileField()  # Audio clip
    response_time = IntegerField()  # milliseconds
    relevance_score = FloatField()
    keyword_coverage = FloatField()
    completeness_score = FloatField()
    clarity_score = FloatField()
    final_marks = IntegerField()
    
class ProctoringEvent(models.Model):
    # Every suspicious event logged
    session = ForeignKey(InterviewSession)
    timestamp = DateTimeField()
    event_type = CharField()  # 'multiple_faces', 'looking_away', 'audio_anomaly'
    severity = CharField()  # 'info', 'warning', 'critical'
    screenshot = ImageField()  # Proof
    action_taken = CharField()
    
class InterviewHistory(models.Model):
    # Premium feature - full historical record
    user = ForeignKey(User)
    interviews = JSONField()  # List of past interviews with scores
    trends_data = JSONField()  # Performance trends
    last_accessed = DateTimeField()
```

---

## 8. API Endpoints Required

### Face Recognition
```
POST /auth/api/face/enroll/
  - Register candidate face (after verified identity)
  
POST /auth/api/face/verify/
  - Verify candidate face before interview
  - Returns: { verified: true/false, confidence: 0-100 }
```

### Interview Management
```
POST /auth/api/interview/start/
  - Initiate session, return interview ID & questions
  
POST /auth/api/interview/{id}/answer/
  - Submit answer for scoring
  - Body: { question_num, response_text, audio_base64, response_time }
  
POST /auth/api/interview/{id}/end/
  - Complete interview, trigger report generation
  
GET /auth/api/interview/{id}/evaluation/
  - Get detailed report with scores
```

### Proctoring
```
POST /auth/api/interview/{id}/proctoring-event/
  - Log proctoring violation
  
GET /auth/api/interview/{id}/proctoring-log/
  - Retrieve all violations during session
```

### History
```
GET /auth/api/interview-history/
  - Get all past interviews (premium)
  
GET /auth/api/interview-history/{id}/
  - Get full replay + transcript
```

---

## 9. Technology Stack

### Frontend
- **React 18** - UI Framework
- **MediaPipe** - Face detection/landmark detection
- **face-api.js** - Face recognition/embedding (alternative: TensorFlow.js + MobileNet)
- **Web Speech API** - Speech recognition
- **WebRTC** - Screen sharing & recording
- **RecordRTC** or **MediaRecorder API** - Audio/video recording
- **Axios** - API calls
- **Socket.io** - Real-time proctoring events

### Backend
- **Django 5.1.2** - REST API framework
- **Pillow** - Image processing
- **SciPy** - Vector similarity calculations
- **scikit-learn** - Text vectorization (TF-IDF)
- **Transformers (HuggingFace)** - BERT for embeddings
- **sentence-transformers** - Semantic similarity
- **spaCy** - NLP processing
- **librosa** - Audio analysis
- **OpenCV** - Computer vision
- **Celery** - Async task processing
- **Redis** - Caching & real-time events
- **PostgreSQL** - Primary database

### ML/AI Services
- **Google Cloud Speech-to-Text** (ASR) OR self-hosted Whisper
- **Google Cloud Text-to-Speech** (TTS) OR self-hosted gTTS
- **Hugging Face Models**:
  - `sentence-transformers/all-MiniLM-L6-v2` (semantic similarity)
  - `distilbert-base-uncased-finetuned-sst-2` (intent detection)

---

## 10. Implementation Roadmap

### Phase 1: Core Interview with Face Recognition
- [ ] Face detection & enrollment system
- [ ] Identity verification before interview starts
- [ ] Enhanced session model with face_verified flag
- [ ] Face recognition API endpoints

### Phase 2: Advanced Answer Evaluation
- [ ] NLP evaluation engine with semantic similarity
- [ ] Scoring model integration
- [ ] Per-question scoring API
- [ ] Mock evaluation with sample questions

### Phase 3: Real-Time Proctoring
- [ ] Vision anomaly detection (multiple faces, gaze direction)
- [ ] Audio anomaly detection (background speech)
- [ ] System activity monitoring
- [ ] Proctoring events logging & alerts

### Phase 4: Interview History & Reports
- [ ] Detailed evaluation report generation
- [ ] Interview history database
- [ ] Premium history replay system
- [ ] Trend analysis & improvement tracking

### Phase 5: Polish & Optimization
- [ ] Performance optimization for video/audio streaming
- [ ] Error handling & graceful degradation
- [ ] Mobile responsiveness for proctoring
- [ ] Security hardening & GDPR compliance

---

## 11. Security Considerations

- **Data Encryption**: Encrypt video/audio files at rest & in transit
- **Face Data Security**: Encrypt face embeddings, never store raw images long-term
- **Session Isolation**: Each interview gets unique session ID
- **IP Whitelisting**: Optional restriction to registered IP
- **Screen Monitoring**: Detect virtual backgrounds/video spoofing
- **Tamper Detection**: Alert if browser DevTools opened
- **GDPR Compliance**: Auto-delete after retention period (e.g., 1 year)

---

## 12. User Experience Flow

```
Login → Face Enrollment (if new) → Select Interview Type
  ↓
System Checks Screen (Camera/Mic/Face Verification)
  ↓
Face Verification Successful → Interview Starts
  ↓
[INTERVIEW LOOP]
  Question 1 (TTS plays) → 10-sec window → Candidate speaks
  Response processed → Score awarded → Question 2
  ...
  Question N → End Interview
  ↓
Evaluation Report Generated
  ↓
View Score, Strengths, Weaknesses, Full Report
  ↓
Premium: Save to Interview History, Compare Trends
```

---

This architecture provides a production-grade, AI-powered interview platform with comprehensive proctoring, evaluation, and historical tracking capabilities.
