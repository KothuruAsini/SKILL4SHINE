# SkillHire Chatbot Architecture & Flow

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                            │
│                   src/components/Chatbot.jsx                    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Chat Interface                                          │  │
│  │  - Message display                                       │  │
│  │  - User input field                                      │  │
│  │  - Send button                                           │  │
│  │  - Status indicator                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      ↓ (HTTP POST)                              │
│              http://localhost:8000/api/chat                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (Django)                            │
│              auth_app/api_views.py (chat endpoint)              │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  1. Receive Request                                      │  │
│  │     - Parse JSON message                                 │  │
│  │     - Validate input                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      ↓                                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  2. Load Configuration                                   │  │
│  │     - Read .env variables                                │  │
│  │     - Check AI provider setting                          │  │
│  │     - Load API keys                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      ↓                                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  3. Provider Selection                                   │  │
│  │                                                          │  │
│  │     ┌─────────────────────────────────────────┐        │  │
│  │     │ Try Gemini API (Priority 1)             │        │  │
│  │     │ - Check GEMINI_API_KEY exists           │        │  │
│  │     │ - Send request with history             │        │  │
│  │     │ - Return AI response                     │        │  │
│  │     └─────────────────────────────────────────┘        │  │
│  │     ↓ (if failed or no key)                            │  │
│  │     ┌─────────────────────────────────────────┐        │  │
│  │     │ Try OpenAI API (Priority 2)              │        │  │
│  │     │ - Check OPENAI_API_KEY exists            │        │  │
│  │     │ - Send request with history              │        │  │
│  │     │ - Return AI response                      │        │  │
│  │     └─────────────────────────────────────────┘        │  │
│  │     ↓ (if failed or no key)                            │  │
│  │     ┌─────────────────────────────────────────┐        │  │
│  │     │ Use Fallback Mode (Priority 3)           │        │  │
│  │     │ - Keyword matching                       │        │  │
│  │     │ - Context-aware responses                │        │  │
│  │     │ - Demo responses                         │        │  │
│  │     └─────────────────────────────────────────┘        │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      ↓                                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  4. Send Response                                        │  │
│  │     - Format JSON response                               │  │
│  │     - Include success flag                               │  │
│  │     - Send back to frontend                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                             ↓ (JSON Response)
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                            │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Display Response                                        │  │
│  │  - Add bot message to history                            │  │
│  │  - Update UI                                             │  │
│  │  - Scroll to latest message                              │  │
│  │  - Ready for next input                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request/Response Flow

### 1. User Sends Message

```
User: "Tell me about system design interviews"
        ↓
Frontend JavaScript:
{
  "message": "Tell me about system design interviews",
  "history": [
    {"sender": "bot", "text": "Hi! How can I help?"},
    {"sender": "user", "text": "Hello"}
  ]
}
```

### 2. Backend Processing

```
Backend receives JSON
        ↓
Loads: GEMINI_API_KEY from .env
Loads: CHATBOT_AI_PROVIDER = "gemini"
        ↓
Tries: genai.GenerativeModel('gemini-pro')
        ↓
SUCCESS: Returns AI generated response
```

### 3. Response Sent Back

```
{
  "message": "Tell me about system design interviews",
  "reply": "System design interviews test your ability to...",
  "success": true
}
        ↓
Frontend displays in chat box
```

---

## API Key Configuration Flow

```
┌─────────────────────────────────────────┐
│   1. Create/Get API Key                 │
│   from https://ai.google.dev/          │
│   or https://platform.openai.com/      │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│   2. Add to .env file                   │
│   GEMINI_API_KEY=your-key              │
│   OPENAI_API_KEY=your-key              │
│   CHATBOT_AI_PROVIDER=gemini            │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│   3. Restart Django Server              │
│   python manage.py runserver           │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│   4. Django loads from environment      │
│   os.getenv("GEMINI_API_KEY")          │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│   5. On chat message:                   │
│   Backend authenticates with provider   │
│   genai.configure(api_key=GEMINI_KEY)  │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│   ✅ AI processes and responds          │
└─────────────────────────────────────────┘
```

---

## Error Handling & Fallback

```
User sends message
        ↓
Try Gemini API
├─ Success? → ✅ Use Gemini response
├─ No API key? → Try next
├─ Network error? → Try next
├─ Rate limited? → Try next
└─ API error? → Try next
        ↓
Try OpenAI API
├─ Success? → ✅ Use OpenAI response
├─ No API key? → Try next
└─ API error? → Try next
        ↓
Use Fallback Mode
├─ Keyword matching
├─ Demo responses
└─ ✅ Send fallback response
```

---

## File Organization

```
Interview/
├── .env (API KEYS HERE)
│   ├── GEMINI_API_KEY=...
│   ├── OPENAI_API_KEY=...
│   └── CHATBOT_AI_PROVIDER=gemini
│
├── backend/
│   └── django-auth-project-main/
│       ├── auth_app/
│       │   └── api_views.py
│       │       ├── def chat() - Main endpoint
│       │       ├── def get_ai_response() - AI logic
│       │       └── def get_fallback_response() - Demo mode
│       └── manage.py
│
├── frontend/
│   └── skillhire-project/
│       └── src/
│           └── components/
│               ├── Chatbot.jsx - UI Component
│               └── Chatbot.css - Styling
│
└── Documentation/
    ├── CHATBOT_QUICKSTART.md
    ├── CHATBOT_API_SETUP.md
    └── CHATBOT_IMPLEMENTATION_SUMMARY.md
```

---

## Configuration Decision Tree

```
                    START
                      ↓
        Do you have API keys?
            ↙         ↓         ↘
          No        Gemini     Both
           ↓           ↓          ↓
        DEMO      Set to       Choose
        MODE      "gemini"      One:
                      ↓         /   \
                    ✅ Live   Gem   Open
                   (Gemini)     ↓     ↓
                              ✅     ✅
                            Live    Live
                           (Both)   (Both)
```

---

## User Input Handling

```
User opens chat
        ↓
[Greeting message displayed]
        ↓
User types in input field
├─ "Tell me about technical interviews"
├─ "Practice question"
├─ "How do I prepare?"
└─ [Any other text]
        ↓
User presses Enter or clicks Send
        ↓
Frontend validates input (not empty)
        ↓
Message sent to backend with history
        ↓
Backend processes intelligently
        ↓
Response returns and displays
        ↓
Ready for next message
```

---

## Status Indicator Flow

```
Chat window opens
        ↓
Status: "checking"
        ↓
Ping backend API
├─ Success (200)? → Status: "connected" 🟢
└─ Failure?        → Status: "failed" 🟡
        ↓
User sees indicator
├─ 🟢 = Live API connected
└─ 🟡 = Demo mode (API unavailable)
```

---

## Performance Considerations

```
Message sending:
- Async (non-blocking)
- Timeout: 15 seconds
- Shows "typing..." while waiting
- Error gracefully displayed

API call limits:
- Gemini: 60 requests/minute (free)
- OpenAI: Depends on plan
- Fallback: Unlimited (demo mode)

Response time:
- Gemini API: ~2-5 seconds
- OpenAI API: ~1-3 seconds
- Fallback: Instant (~100ms)
```

---

## Summary

The chatbot architecture ensures:
- ✅ User inputs are properly handled
- ✅ Multiple AI providers supported
- ✅ Intelligent fallback system
- ✅ Secure API key management
- ✅ Responsive user experience
- ✅ Graceful error handling
