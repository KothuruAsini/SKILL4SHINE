# ProfileNew.jsx - Quick Start & Testing Guide

## 🎯 Current Status

Both servers are running:
- ✅ **Backend:** http://localhost:8000 (Django)
- ✅ **Frontend:** http://localhost:5174 (React Vite)

---

## 🚀 Quick Steps to Test Data Persistence

### **Step 1: Access the Application**
Open your browser and go to:
```
http://localhost:5174
```

### **Step 2: Log In**
- If you have an account, log in with your credentials
- The system will store your user data in localStorage

### **Step 3: Navigate to Profile**
- Click on your profile icon or navigate to `/profile`
- You should see the ProfileNew.jsx component loaded

### **Step 4: Add Some Data (Example: Education)**

#### Add Education Entry:
```
1. Scroll to "Education" section
2. Click "+ Add Education" button
3. Fill in the form:
   - School/College: "MIT University"
   - Degree: "Bachelor of Technology"
   - Field of Study: "Computer Science"
   - Start Date: "2020"
   - End Date: "2024"
   - Grade: "A"
4. Click "Save Education"
5. You should see a success message
```

### **Step 5: Test Data Persistence**

#### **Test A: Page Refresh (Instant Cache)**
```
1. Complete Step 4 (Add Education)
2. ✅ Without saving, press F5 or Cmd+R to refresh
3. ✅ Expected: Education data is still there!
   Reason: Data loaded from localStorage cache
4. The data appears instantly before the backend fetches
```

#### **Test B: Verify Database Storage**
```
1. Complete Step 4 (Add Education)
2. Click the Save button
3. Wait for "Education saved successfully!" alert
4. Open browser DevTools (F12)
5. Go to Application > Local Storage
6. Search for 'profile_cache_v1'
7. Expand it and verify education data is stored
8. Go back to browser, refresh page (F5)
9. ✅ Expected: Education data is still visible
   Reason: Data persists in both localStorage AND database
```

#### **Test C: Complete Browser Restart**
```
1. Complete Step 4 and save
2. Verify data is on screen
3. Close entire browser (Ctrl+W or Cmd+Q)
4. Clear all browser data if you want (not necessary)
5. Reopen browser
6. Navigate to http://localhost:5174
7. Log in again
8. Go to profile
9. ✅ Expected: Education data is still there!
   Reason: Data loaded from backend database on app start
```

---

## 📝 Complete Testing Workflow

### **Test Flow 1: Add Multiple Items**

```bash
# Step 1: Add Education
- Click "+ Add Education"
- Enter: School="Stanford", Degree="MS", Field="AI"
- Click Save
- ✅ Verify data appears

# Step 2: Add Work Experience
- Click "+ Add Work Experience"
- Enter: Company="Google", Role="Engineer", Duration="2024-Present"
- Click Save
- ✅ Verify both education and experience are visible

# Step 3: Add Project
- Click "+ Add Project"
- Enter: Title="ML Model", Description="...", Technologies="Python,TensorFlow"
- Click Save
- ✅ Verify all 3 items are visible

# Step 4: Add Certificate
- Click "+ Add Certificate"
- Enter: Title="AWS Certified", Issuer="Amazon"
- Click Save
- ✅ Verify all 4 items are visible

# Step 5: Upload Avatar
- Click "Upload Avatar"
- Select a JPG/PNG image (200x200 minimum)
- Wait for upload
- ✅ Verify avatar displays

# Step 6: Upload Banner
- Click "Upload Banner"
- Select a JPG/PNG image (800x200 minimum)
- Wait for upload
- ✅ Verify banner displays

# Step 7: Add Skills
- Enter skill name "Python"
- Click "Add"
- Enter skill name "React"
- Click "Add"
- ✅ Verify skills appear in list

# Step 8: Update Social Links
- Click "Edit Social Links"
- Enter GitHub: "https://github.com/username"
- Enter LinkedIn: "https://linkedin.com/in/username"
- Click Save
- ✅ Verify social links saved
```

### **After completing all steps - Refresh Page (F5)**
```
✅ All data should still be visible
✅ Avatar and banner images should load
✅ All education, work, projects, etc. should be there
✅ Skills should still be displayed
✅ No data loss on refresh
```

---

## 🔍 How Data Persistence Works

### **Layer 1: Browser Memory (React State)**
```
When you modify a field → React state updates immediately → UI updates instantly
```

### **Layer 2: Local Storage Cache`
```
Every time state changes → useEffect auto-saves to localStorage
This survives: Page refresh ✅
This survivors: Browser close and reopen ✅ (until cache is cleared)
```

### **Layer 3: Backend Database**
```
When you click Save button → API call to backend → Data stored in database
This survives: Entire browser/device restart ✅
This is permanent ✅
```

### **Data Flow on Fresh Load**
```
Step 1: User loads page
    ↓
Step 2: Component mounts, useEffect runs
    ↓
Step 3: Try to load from localStorage cache
    ↓
Step 4: If cache exists → Display immediately (0-5ms)
    ↓
Step 5: Fetch from backend in parallel
    ↓
Step 6: If backend data is newer → Update display
    ↓
Step 7: Save backend data to localStorage cache
    ↓
Step 8: Done! User sees latest data with no waiting
```

---

## 📂 Where Data is Stored

### **On Disk (Backend Server)**
```
d:\Interview\backend\django-auth-project-main\
├── db.sqlite3                    # Main database with all profile data
├── media/
│   ├── avatars/                  # Profile pictures
│   │   ├── user_1_avatar.jpg
│   │   ├── user_2_avatar.png
│   │   └── ...
│   ├── banners/                  # Banner images
│   │   ├── user_1_banner.jpg
│   │   └── ...
│   └── resumes/                  # Resume files
│       ├── user_1_resume.pdf
│       └── ...
```

### **In Browser**
```
Browser Local Storage
├── key: 'profile_cache_v1'
├── value: JSON with all profile sections
│   ├── profileData (basic info)
│   ├── education (array)
│   ├── workExperiences (array)
│   ├── projects (array)
│   ├── certificates (array)
│   ├── achievements (array)
│   ├── skills (array)
│   └── resumeUpload (file info)
└── Survives: Page refresh, browser close (until manually cleared)

Browser Session Storage
├── Temporary data during session
└── Cleared when browser closes

React Component State
├── All form fields and data
└── Lost on page refresh (but restored from cache)
```

---

## 🧪 Testing with Browser DevTools

### **Monitor Local Storage**
```
1. Open DevTools: F12
2. Go to Application tab
3. Click on Local Storage
4. Click http://localhost:5174
5. Search for 'profile_cache_v1'
6. Double-click to expand it
7. You should see:
   {
     "profileData": { "username": "...", "email": "...", ... },
     "education": [ { "school": "...", "degree": "...", ... } ],
     "workExperiences": [ ... ],
     "projects": [ ... ],
     "certificates": [ ... ],
     "skills": [ "Python", "JavaScript", ... ],
     ...
   }
```

### **Monitor Network Requests**
```
1. Open DevTools: F12
2. Go to Network tab
3. Add a new education entry
4. Click Save
5. You should see:
   - POST request to /api/profile/education/add/
   - 201 or 200 status code
   - Response contains the created education with ID
6. Open another profile section and save
7. You should see more requests to other endpoints
```

### **Monitor Console**
```
1. Open DevTools: F12
2. Go to Console tab
3. Make an API call
4. You should see console logs:
   - "User Data for upload: { id: 1, username: ... }"
   - "API response: { id: 1, school: ..., ... }"
   - No error messages
```

---

## ⚠️ Common Issues & Solutions

### **Issue 1: "Profile not loading"**
**Symptoms:** Page shows loading spinner, then nothing
**Solution:**
```
1. Check if backend server is running
   Terminal: cd backend && python manage.py runserver 0.0.0.0:8000
2. Check if you're logged in
   Make sure localStorage has 'user' key with valid user data
3. Check browser console for errors (F12 > Console)
4. Check network requests (F12 > Network)
```

### **Issue 2: "Saved data not appearing"**
**Symptoms:** Click save, see success alert, but data doesn't show
**Solution:**
```
1. Refresh page (F5) - data might load after refresh
2. Check localStorage cache (F12 > Application > Local Storage)
3. Check backend database:
   - Open http://localhost:8000/admin/
   - Check if the model has entries
4. Check API response in Network tab (F12 > Network)
```

### **Issue 3: "Images not displaying"**
**Symptoms:** Avatar/banner show as broken image icon
**Solution:**
```
1. Check image upload status
   - Should see "Avatar uploaded successfully!" alert
   
2. Check image URL is correct
   - F12 > Elements
   - Right-click image > Inspect
   - Check src attribute
   - Try opening the URL in new tab
   
3. Verify backend media folder has the file
   - Go to: d:\Interview\backend\django-auth-project-main\media\avatars\
   - Should see uploaded image file
   
4. Check MEDIA_URL and MEDIA_ROOT in Django settings
   - They should point to /media/ directory
```

### **Issue 4: "Data lost after closing browser"**
**Symptoms:** Data was there, close browser, reopen, data is gone
**Solution:**
```
1. Data should persist if you clicked Save button
2. Verify you actually clicked the Save button (not just edited)
3. Check if browser has localStorage enabled
4. Check backend database for the data:
   - Django admin: http://localhost:8000/admin/
   - Look for the created entries
5. If data is in database but not loading:
   - Check user authentication (must be logged in as correct user)
```

### **Issue 5: "Uploads are too slow"**
**Symptoms:** Uploading takes a long time
**Solution:**
```
1. Check file size (should be < 5MB for images, < 10MB for resume)
2. Check backend server logs for slow operations
3. Consider compressing images before upload
4. For large files, implement chunked uploading
```

---

## 🔄 Database Verification

### **Check if Backend Database is Working**

```bash
# Option 1: Use Django Admin
1. Start backend: python manage.py runserver
2. Go to: http://localhost:8000/admin/
3. Log in with superuser credentials (or create one)
4. You should see:
   - Users
   - User Profiles
   - Education
   - Experience
   - Projects
   - Certificates
   - Skills
   - And more...

# Option 2: Run Django Shell
python manage.py shell

from auth_app.models import CustomUser, UserProfile, Education
user = CustomUser.objects.first()
print(user.username)
print(user.enhanced_profile.phone)
print(list(user.education.values()))
```

---

## 📊 Performance Metrics

### **Expected Performance**

```
Initial Load:
- First time: 2-3 seconds (fetch from backend)
- Subsequent: 50-200ms (load from cache, background sync)

API Response Times:
- GET /api/profile/: 100-300ms
- POST (add education/work): 150-400ms
- POST (upload avatar): 300-800ms (depends on file size)
- File operations: 200-500ms

Data Sync:
- localStorage write: 5-50ms
- State update: 1-10ms
- UI render: 0-500ms
```

### **Optimization Tips**

```
For faster loads:
1. localStorage caching is enabled (instant display)
2. Background API calls update data
3. No need to wait for backend before showing cache

For faster uploads:
1. Compress images before uploading
2. Resize to exact dimensions (avoid backend processing)
3. Use file upload validation

For better UX:
1. Show loading indicators during API calls
2. Show success/error alerts
3. Disable save button while request is pending
```

---

## 🎛️ API Debugging

### **Test API Endpoints Manually**

```bash
# Using PowerShell/Command Prompt on Windows

# 1. Get Profile Data
curl -X GET "http://localhost:8000/api/profile/?user_id=1&username=testuser" ^
  -H "Content-Type: application/json"

# 2. Add Education
curl -X POST "http://localhost:8000/api/profile/education/add/" ^
  -H "Content-Type: application/json" ^
  -d "{\"user_id\": 1, \"school\": \"MIT\", \"degree\": \"BS\", \"field\": \"CS\", \"start_date\": \"2020\", \"end_date\": \"2024\"}"

# 3. Upload Avatar
curl -X POST "http://localhost:8000/api/profile/avatar/" ^
  -F "file=@C:\path\to\image.jpg" ^
  -F "user_id=1" ^
  -F "username=testuser"

# 4. Update Social Links
curl -X PATCH "http://localhost:8000/api/profile/social-links/" ^
  -H "Content-Type: application/json" ^
  -d "{\"user_id\": 1, \"github\": \"https://github.com/username\"}"
```

---

## ✅ Final Verification Checklist

After running the complete system, verify:

- [ ] Backend server starts without errors
- [ ] Frontend loads without errors
- [ ] Can log in to the application
- [ ] Can navigate to profile page
- [ ] All form sections are visible
- [ ] Can add new education entry
- [ ] Can save education (see success alert)
- [ ] Page refresh keeps education data
- [ ] Can add multiple items (work, projects, etc.)
- [ ] Can upload avatar image
- [ ] Avatar appears on profile
- [ ] Can upload banner image
- [ ] Banner appears on profile
- [ ] Can add skills
- [ ] Can update social links
- [ ] Can upload resume
- [ ] All data persists after page refresh
- [ ] All data persists after browser close/reopen
- [ ] No console errors when performing actions
- [ ] No network errors in DevTools
- [ ] Database shows stored data in admin panel

---

## 📞 API Endpoint Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/profile/` | Get all profile data |
| PATCH | `/api/profile/` | Update basic profile |
| POST | `/api/profile/avatar/` | Upload avatar |
| POST | `/api/profile/banner/` | Upload banner |
| PATCH | `/api/profile/social-links/` | Update social links |
| POST | `/api/profile/skills/add/` | Add skill |
| POST | `/api/profile/skills/remove/` | Remove skill |
| POST | `/api/profile/experience/add/` | Add work experience |
| PUT | `/api/profile/experience/<id>/update/` | Update experience |
| DELETE | `/api/profile/experience/<id>/delete/` | Delete experience |
| POST | `/api/profile/education/add/` | Add education |
| PUT | `/api/profile/education/<id>/update/` | Update education |
| DELETE | `/api/profile/education/<id>/delete/` | Delete education |
| POST | `/api/profile/projects/add/` | Add project |
| PUT | `/api/profile/projects/<id>/update/` | Update project |
| DELETE | `/api/profile/projects/<id>/delete/` | Delete project |
| POST | `/api/profile/certificates/add/` | Add certificate |
| PUT | `/api/profile/certificates/<id>/update/` | Update certificate |
| DELETE | `/api/profile/certificates/<id>/delete/` | Delete certificate |
| POST | `/api/profile/achievements/add/` | Add achievement |
| PUT | `/api/profile/achievements/<id>/update/` | Update achievement |
| DELETE | `/api/profile/achievements/<id>/delete/` | Delete achievement |
| POST | `/api/profile/responsibilities/add/` | Add responsibility |
| PUT | `/api/profile/responsibilities/<id>/update/` | Update responsibility |
| DELETE | `/api/profile/responsibilities/<id>/delete/` | Delete responsibility |
| POST | `/api/profile/resume/` | Upload resume |
| DELETE | `/api/profile/resume/delete/` | Delete resume |

---

## 🎓 Learning Resources

- **Complete Backend Guide:** `PROFILENEW_COMPLETE_BACKEND_GUIDE.md`
- **Django Documentation:** https://docs.djangoproject.com/
- **React Hooks:** https://react.dev/reference/react/hooks
- **LocalStorage API:** https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage

---

**Last Updated:** February 18, 2026
**Status:** ✅ Production Ready
**Version:** 1.0.0

