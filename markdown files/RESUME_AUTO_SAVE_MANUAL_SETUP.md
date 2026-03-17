# Resume Builder - Auto-Save Manual Setup Guide
## For Enterprise and Advanced Users

## 📋 Prerequisites Installation

This guide is for enterprise and advanced users who want to manually install and configure all prerequisites for the auto-save feature.

## 🔧 Backend Prerequisites

### 1. Python Dependencies

**Required Packages:**
```bash
pip install reportlab python-docx
```

**Version Requirements:**
- `reportlab>=3.6.0` - For PDF generation
- `python-docx>=0.8.11` - For DOCX generation
- `Django>=3.2` - Framework
- `djangorestframework>=3.12` - API support

**Installation in Virtual Environment:**
```bash
# Navigate to backend directory
cd d:\Interview\backend\django-auth-project-main

# Activate virtual environment (if using)
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install packages
pip install reportlab python-docx

# Verify installation
pip list | grep -E "reportlab|python-docx"
```

**Expected Output:**
```
python-docx    0.8.11
reportlab      3.6.13
```

### 2. Database Configuration

**Apply Migrations:**
```bash
# Create migrations for ResumeDraft model
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Verify migration
python manage.py showmigrations auth_app
```

**Expected Output:**
```
auth_app
 [X] 0001_initial
 [X] 0002_...
 ...
 [X] 0019_resumedraft
```

### 3. Backend Server Configuration

**Update settings.py (if needed):**
```python
# Add to INSTALLED_APPS if not present
INSTALLED_APPS = [
    ...
    'rest_framework',
    'corsheaders',
    'auth_app',
]

# CORS settings for frontend
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
]

# Or allow all (development only)
CORS_ALLOW_ALL_ORIGINS = True
```

**Start Backend Server:**
```bash
python manage.py runserver
```

**Verify Backend:**
```bash
# Test API endpoint
curl http://localhost:8000/api/resume-draft/list/?user_id=1
```

## 🎨 Frontend Prerequisites

### 1. Node.js Dependencies

**Required Packages:**
```bash
# Navigate to frontend directory
cd d:\Interview\frontend\skillhire-project

# Install dependencies
npm install

# Or with yarn
yarn install
```

**Key Dependencies:**
- `react>=17.0.0`
- `react-router-dom>=6.0.0`
- `lucide-react` (for icons)

### 2. Environment Configuration

**Create/Update `.env` file:**
```env
# API Base URL
REACT_APP_API_BASE_URL=http://localhost:8000

# Auto-save settings (optional)
REACT_APP_AUTOSAVE_DELAY=5000
REACT_APP_AUTOSAVE_ENABLED=true
```

### 3. Start Frontend Server

```bash
npm start
# Or
yarn start
```

**Expected Output:**
```
Compiled successfully!

You can now view skillhire-project in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.x:3000
```

## 🔐 Authentication Setup

### 1. Verify User Authentication

**Check localStorage has user data:**
```javascript
// Open browser console
localStorage.getItem('user')
// Should return: {"id": 1, "username": "...", ...}
```

### 2. Test Login Endpoint

```bash
# Test login API
curl -X POST http://localhost:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

## 🧪 Testing Auto-Save Feature

### 1. Manual Testing

**Steps:**
1. Login to application
2. Navigate to `/student/profile/resumebuilder`
3. Make any change to resume
4. Wait 5 seconds
5. Check status shows "auto-saved"
6. Verify draft in history

### 2. API Testing

**Save Draft Request:**
```bash
curl -X POST http://localhost:8000/api/resume-draft/save/ \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "title": "Test Auto-save",
    "resume_data": {
      "personalInfo": {
        "fullName": "John Doe",
        "email": "john@example.com"
      },
      "summary": "Test summary",
      "experience": [],
      "education": [],
      "skills": [],
      "certifications": []
    },
    "template": "modern"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Draft saved successfully",
  "draft": {
    "id": 1,
    "title": "Test Auto-save",
    "version": 1,
    "is_active": true,
    "created_at": "2026-02-20T10:00:00Z",
    "updated_at": "2026-02-20T10:00:00Z"
  },
  "created": true
}
```

### 3. Browser Console Testing

**Open Developer Tools and run:**
```javascript
// Check if auto-save timer is running
console.log('Auto-save enabled:', 
  document.querySelector('input[type="checkbox"]').checked
);

// Trigger manual auto-save (for testing)
// (Assuming function is accessible in global scope)
// autoSaveDraftToBackend();
```

## 🔧 Advanced Configuration

### 1. Custom Auto-Save Interval

**Edit ResumeBuilderNew.jsx:**
```javascript
// Change from 5000ms to custom value
const AUTOSAVE_DELAY = process.env.REACT_APP_AUTOSAVE_DELAY || 5000;

useEffect(() => {
  // ... existing code
  const timer = setTimeout(() => {
    autoSaveDraftToBackend();
  }, AUTOSAVE_DELAY); // Use custom delay
  // ...
}, [resume, template, autoSaveEnabled]);
```

### 2. Database Optimization

**Add indexes (if needed):**
```python
# In models.py, already configured:
class ResumeDraft(models.Model):
    # ...
    class Meta:
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', '-updated_at']),
            models.Index(fields=['user', 'is_active']),
        ]
```

**Verify indexes:**
```bash
python manage.py sqlmigrate auth_app 0019
```

### 3. Performance Tuning

**Backend - Add caching:**
```python
# In resume_draft_api.py
from django.core.cache import cache

def get_resume_drafts(request):
    user_id = request.GET.get('user_id')
    cache_key = f'drafts_{user_id}'
    
    # Try cache first
    cached_drafts = cache.get(cache_key)
    if cached_drafts:
        return JsonResponse(cached_drafts)
    
    # ... existing code
    
    # Cache for 5 minutes
    cache.set(cache_key, response_data, 300)
    return JsonResponse(response_data)
```

**Frontend - Debounce optimization:**
```javascript
// Already implemented with 5-second debounce
// To adjust, change timeout value in useEffect
```

## 🔒 Security Configuration

### 1. HTTPS Configuration (Production)

**Update API base URL:**
```javascript
const API_BASE = process.env.REACT_APP_API_BASE_URL || 
                 'https://your-domain.com';
```

**Django settings for HTTPS:**
```python
# In settings.py
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
```

### 2. CORS Configuration

**Restrict CORS in production:**
```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "https://your-frontend-domain.com",
]

CORS_ALLOW_CREDENTIALS = True
```

### 3. Rate Limiting

**Install django-ratelimit:**
```bash
pip install django-ratelimit
```

**Apply to save endpoint:**
```python
from django_ratelimit.decorators import ratelimit

@ratelimit(key='user', rate='10/m')  # 10 saves per minute
@csrf_exempt
def save_resume_draft(request):
    # ... existing code
```

## 📊 Monitoring Setup

### 1. Logging Configuration

**Add logging to auto-save:**
```python
# In resume_draft_api.py
import logging

logger = logging.getLogger(__name__)

def save_resume_draft(request):
    logger.info(f"Auto-save request from user {user_id}")
    # ... existing code
    logger.info(f"Draft {draft.id} saved successfully")
```

**Configure Django logging:**
```python
# settings.py
LOGGING = {
    'version': 1,
    'handlers': {
        'file': {
            'class': 'logging.FileHandler',
            'filename': 'resume_autosave.log',
        },
    },
    'loggers': {
        'auth_app': {
            'handlers': ['file'],
            'level': 'INFO',
        },
    },
}
```

### 2. Error Tracking

**Frontend error monitoring:**
```javascript
// In ResumeBuilderNew.jsx
const autoSaveDraftToBackend = async () => {
  try {
    // ... existing code
  } catch (error) {
    // Log to monitoring service
    console.error('Auto-save error:', error);
    
    // Send to error tracking (e.g., Sentry)
    if (window.Sentry) {
      window.Sentry.captureException(error);
    }
  }
};
```

## 🧪 Troubleshooting Tools

### 1. Debug Mode

**Enable Django debug output:**
```python
# settings.py (development only)
DEBUG = True

# More verbose error messages
LOGGING['loggers']['auth_app']['level'] = 'DEBUG'
```

### 2. Network Inspection

**Browser DevTools:**
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: `/api/resume-draft/`
4. Make changes to resume
5. Watch for POST requests
6. Check request/response

### 3. Database Inspection

**Check saved drafts:**
```bash
python manage.py shell
```

```python
from auth_app.models import ResumeDraft, CustomUser

# Get user
user = CustomUser.objects.get(id=1)

# Get all drafts
drafts = ResumeDraft.objects.filter(user=user)
for draft in drafts:
    print(f"{draft.id}: {draft.title} (v{draft.version})")

# Get latest draft
latest = ResumeDraft.objects.filter(user=user).first()
print(latest.resume_data)
```

## 🚀 Production Deployment

### 1. Build Frontend

```bash
cd frontend/skillhire-project
npm run build
# Creates optimized build in ./build/
```

### 2. Configure Web Server

**Nginx configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/skillhire-project/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 3. Django Production Settings

```bash
# Set environment variables
export DJANGO_SETTINGS_MODULE=project.settings.production
export SECRET_KEY='your-secret-key'
export DEBUG=False

# Collect static files
python manage.py collectstatic

# Run with Gunicorn
gunicorn project.wsgi:application --bind 0.0.0.0:8000
```

## 📝 Verification Checklist

- [ ] Backend server running on port 8000
- [ ] Frontend server running on port 3000
- [ ] Database migrations applied
- [ ] reportlab and python-docx installed
- [ ] CORS configured correctly
- [ ] User can login successfully
- [ ] Auto-save checkbox appears in toolbar
- [ ] Draft saves after 5 seconds
- [ ] Status shows "auto-saved"
- [ ] History shows saved drafts
- [ ] PDF/DOC downloads work
- [ ] No console errors
- [ ] Network requests succeed

## 🆘 Common Issues

### Issue: "Module not found: reportlab"
**Solution:**
```bash
pip install reportlab
# Restart Django server
```

### Issue: "CORS blocked"
**Solution:**
```python
# settings.py
CORS_ALLOW_ALL_ORIGINS = True  # Development
```

### Issue: "Auto-save not triggering"
**Solution:**
1. Check user is logged in
2. Verify checkbox is checked
3. Check browser console for errors
4. Verify backend is running

### Issue: "Draft ID null"
**Solution:**
- First save creates draft
- Subsequent saves update it
- Check network tab for response

## 📚 Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [React Documentation](https://react.dev/)
- [reportlab Documentation](https://www.reportlab.com/docs/)
- [python-docx Documentation](https://python-docx.readthedocs.io/)

---

**Setup Complete!** 🎉

The auto-save feature should now be fully functional. Test thoroughly before deploying to production.

For further assistance, check:
- [RESUME_AUTO_SAVE_FEATURE.md](RESUME_AUTO_SAVE_FEATURE.md) - Feature documentation
- [RESUME_DRAFT_SYSTEM_COMPLETE.md](RESUME_DRAFT_SYSTEM_COMPLETE.md) - Full system docs

**Version:** 1.1.0  
**Last Updated:** February 20, 2026  
**Status:** ✅ Production Ready
