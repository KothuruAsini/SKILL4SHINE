# Quick Start Guide - SkillHire Chatbot with API Keys

## 🚀 Quick Setup (5 minutes)

### Step 1: Add API Keys to `.env`

File: `backend/django-auth-project-main/.env`

```bash
# Get free key from https://ai.google.dev/
GEMINI_API_KEY=your-api-key-here

# Set which provider to use
CHATBOT_AI_PROVIDER=gemini
```

### Step 2: Install Python Package

```bash
cd backend/django-auth-project-main
pip install google-generativeai
```

### Step 3: Run Servers

**Terminal 1 - Backend:**
```bash
cd backend/django-auth-project-main
python manage.py runserver
# Should show: Starting development server at http://localhost:8000/
```

**Terminal 2 - Frontend:**
```bash
cd frontend/skillhire-project
npm run dev
# Should show: Local: http://localhost:5173/
```

### Step 4: Test Chatbot

1. Open http://localhost:5173/
2. Click the chat bubble icon (💬)
3. Type: "Tell me about technical interviews"
4. Get intelligent AI response! 🎉

---

## 🔧 API Key Configuration

### Option 1: Google Gemini (Recommended)

Free, no credit card needed:

1. Go to https://ai.google.dev/
2. Click "Get API Key" 
3. Select/create a project
4. Copy the key
5. Paste in `.env`: `GEMINI_API_KEY=...`

**Limits:** 60 requests/minute (free)

### Option 2: OpenAI

Requires paid account:

1. Go to https://platform.openai.com/
2. Create API key
3. Set billing
4. Paste in `.env`: `OPENAI_API_KEY=...`

---

## 📊 How It Works

```
User types in chat box
         ↓
Frontend sends to http://localhost:8000/api/chat
         ↓
Backend loads API key from .env
         ↓
Tries Gemini API → If fails, tries OpenAI → If fails, uses demo mode
         ↓
Returns response to frontend
         ↓
Shows in chat box ✅
```

---

## ✅ Verify Setup

### Check Backend is Working

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","history":[]}'
```

Should return:
```json
{"message":"Hello","reply":"...response...","success":true}
```

### Check API Key

View the Django logs when sending a message:
- `✅ Using Gemini API` = Success with API key
- `📝 Using fallback mode` = Demo mode (check API key)

---

## 🐛 Troubleshooting

### Backend Connection Failed
- Check: Is Django running on http://localhost:8000/ ?
- Check: CORS enabled in Django settings (should be by default)

### API Key Not Working
- Check: Is it copied correctly? (no spaces)
- Check: Does the key have required permissions?
- Try: Reset the key from the provider

### Getting Demo Mode Responses
- Check: Is API key set in `.env` ?
- Check: Did you restart the Django server after adding key?
- Try: Test the key with provider's testing tool

---

## 📁 Key Files Updated

| File | Change |
|------|--------|
| `.env` | API key configuration |
| `api_views.py` | Chat endpoint with API support |
| `Chatbot.jsx` | Frontend with user input handling |

---

## 🎯 What Works Now

✅ User can type any question  
✅ Backend receives and processes message  
✅ API provider processes intelligently  
✅ Maintains conversation context  
✅ Falls back to demo if API unavailable  
✅ Shows connection status  

---

## 📚 Full Documentation

See `CHATBOT_API_SETUP.md` for detailed information.

---

**Happy interviewing! 🎓**
