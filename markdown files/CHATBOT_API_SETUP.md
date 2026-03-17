# SkillHire Chatbot API Setup Guide

## Overview
The SkillHire chatbot is now fully integrated with API key support. It can use **Google Gemini API** or **OpenAI API** for intelligent responses, with an intelligent fallback mode.

## Architecture

```
Frontend (React)
    ↓ (HTTP POST)
Backend (Django)
    ↓
AI Service (Gemini/OpenAI)
    ↓
Response Back
```

## Setup Instructions

### Step 1: Configure Environment Variables

Edit `.env` file in `backend/django-auth-project-main/`:

```bash
# Get Gemini API Key from: https://ai.google.dev/
GEMINI_API_KEY=your-gemini-api-key-here

# Get OpenAI API Key from: https://platform.openai.com/
OPENAI_API_KEY=your-openai-api-key-here

# Choose which AI provider to use (default: gemini)
CHATBOT_AI_PROVIDER=gemini
# Options: gemini, openai, or fallback (demo mode)
```

### Step 2: Install Required Python Packages

In your Django backend virtual environment:

```bash
# For Google Gemini API
pip install google-generativeai

# For OpenAI API
pip install openai

# Both are already included if you installed all dependencies
```

### Step 3: Start the Backend Server

```bash
cd backend/django-auth-project-main
python manage.py runserver
```

Expected output:
```
Starting development server at http://localhost:8000/
```

### Step 4: Start the Frontend Server

In a new terminal:

```bash
cd frontend/skillhire-project
npm run dev
```

Expected output:
```
Local: http://localhost:5173/
```

## API Endpoint

**URL:** `http://localhost:8000/api/chat`  
**Method:** `POST`  
**Content-Type:** `application/json`

### Request Format

```json
{
  "message": "Tell me about system design interviews",
  "history": [
    { "sender": "bot", "text": "Hi! How can I help?" },
    { "sender": "user", "text": "Hello" }
  ]
}
```

### Response Format

Success (200):
```json
{
  "message": "Tell me about system design interviews",
  "reply": "System design interviews test your ability to...",
  "success": true
}
```

Error (400):
```json
{
  "error": "Message is required",
  "success": false
}
```

## Features

### 1. **User Input Handling**
- Receives user messages through the chat interface
- Maintains conversation history for context
- Auto-detects when a new chat window opens

### 2. **API Key Management**
- Supports multiple AI providers
- Automatic fallback to demo mode if APIs unavailable
- Secure environment variable storage

### 3. **Smart Context Awareness**
- Analyzes last 4 messages for conversation context
- Provides targeted responses based on interview type
- Understands follow-up questions

### 4. **Fallback System**
- If Gemini API fails → tries OpenAI API
- If both fail → uses intelligent keyword-based responses
- Demo mode provides helpful default responses

### 5. **Status Indicator**
- Shows real-time connection status
- Visual indicator in chatbot header:
  - 🟢 Connected to backend (live API)
  - 🟡 Demo mode (fallback)

## How It Works

### Message Flow

1. **User Input** → User types message in chat box
2. **Frontend Send** → Message + history sent to backend
3. **Backend Processing**:
   - Check if Gemini API key exists → try Gemini
   - If fails or no key → try OpenAI
   - If both fail → use fallback mode
4. **Response** → Return AI-generated or fallback response
5. **Display** → Show response in chat interface

### System Context

The chatbot uses this system prompt:
```
You are SkillHire AI, an expert interview preparation assistant. 
You help users prepare for technical interviews, system design interviews, 
and behavioral interviews. You are friendly, encouraging, and provide 
clear, actionable advice.
```

## Testing the Chatbot

### 1. Test with Gemini API
```bash
# Set in .env
CHATBOT_AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
```

Try messages like:
- "Tell me about technical interviews"
- "Practice HR questions"
- "Explain system design"

### 2. Test with OpenAI API
```bash
# Set in .env
CHATBOT_AI_PROVIDER=openai
OPENAI_API_KEY=your-key
```

### 3. Test Fallback Mode (Demo)
```bash
# Leave API keys empty or set provider to 'fallback'
CHATBOT_AI_PROVIDER=fallback
```

## Common Issues & Solutions

### Issue: "Connection failed" or demo mode only

**Solution:**
1. Check backend is running: `http://localhost:8000/api/chat`
2. Verify CORS is enabled in Django settings
3. Check browser console (F12) for detailed errors

### Issue: API key not working

**Solution:**
1. Verify API key is correct (copy-paste)
2. Check quota/billing limits on your API provider
3. Ensure key has required permissions
4. Test key validity with provider's testing tool

### Issue: Slow responses

**Solution:**
1. Check API provider status page
2. Network connectivity (especially for large response)
3. Try with fewer messages in history
4. Switch to different AI provider

### Issue: "Invalid JSON" error

**Solution:**
1. Check frontend is sending valid message format
2. Ensure message string is properly escaped
3. Check browser network tab for request body

## API Key Sources

### Google Gemini API
1. Go to https://ai.google.dev/
2. Click "Get API Key"
3. Create or select a project
4. Copy the generated key
5. Paste in `.env` file

**Free tier:** 60 requests/minute

### OpenAI API
1. Go to https://platform.openai.com/
2. Sign up/login
3. Navigate to API keys
4. Create new secret key
5. Copy and store securely
6. Paste in `.env` file

**Note:** OpenAI requires paid account

## Production Deployment

When deploying to production:

1. **Secure Environment Variables**
   - Use environment secrets manager (AWS Secrets Manager, etc.)
   - Never commit `.env` to git
   - Use `.env.example` with placeholder values

2. **Set CSRF and CORS**
   ```python
   # settings.py
   CORS_ALLOWED_ORIGINS = [
       "https://yourdomain.com",
   ]
   ```

3. **Enable HTTPS**
   - All API calls should use HTTPS
   - Update backend URL in frontend if needed

4. **Rate Limiting**
   - Consider implementing rate limiting
   - Monitor API usage and costs

## File Locations

- **Backend API:** `backend/django-auth-project-main/auth_app/api_views.py` (lines 211+)
- **Frontend Component:** `frontend/skillhire-project/src/components/Chatbot.jsx`
- **CSS Styling:** `frontend/skillhire-project/src/components/Chatbot.css`
- **Environment Config:** `backend/django-auth-project-main/.env`

## Available Chat Features

The chatbot can help with:

✅ Technical Interview Questions
- Data structures & algorithms
- Problem-solving approaches
- Code optimization

✅ Behavioral Interview Prep
- Common HR questions
- STAR method
- Situation handling

✅ System Design
- Architecture design
- Scalability patterns
- Trade-offs and decisions

✅ Interview Tips
- Resume review tips
- Communication skills
- Confidence building

## Next Steps

1. ✅ Set up API keys in `.env`
2. ✅ Install required packages
3. ✅ Start backend server
4. ✅ Start frontend server
5. ✅ Test chatbot functionality
6. ✅ Deploy to production

---

**Questions?** Check the browser console (F12) for detailed logs and error messages.
