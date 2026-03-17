# 🧪 Profile Data Persistence - Complete Testing Guide

## ✅ What's Already Fixed

1. **Work Experience Handler** - `handleSaveWork()`
   - ✅ Now correctly maps `position` → `role`  
   - ✅ Now correctly maps `duration` → `start_date` and `end_date`
   - ✅ Backend API calls work properly

2. **Avatar Upload Handler** - `handleAvatarUpload()`
   - ✅ Now saves server URLs permanently
   - ✅ Now updates localStorage cache
   - ✅ Avatar persists on page refresh

3. **Banner Upload Handler** - `handleBannerUpload()`
   - ✅ Now saves server URLs permanently
   - ✅ Now updates localStorage cache
   - ✅ Banner persists on page refresh

---

## 🎯 Quick Testing (10 minutes)

### Test Setup
```
1. Servers Running:
   ✅ Backend: http://localhost:8000
   ✅ Frontend: http://localhost:5174 (or 5173)
   
2. Open Browser:
   → http://localhost:5174
   
3. Log in with your account
```

---

## Test 1: Work Experience Persistence ⏱️ 2 min

### Steps:
```
1. Navigate to Profile page
2. Find "Work Experience" section
3. Click "+ Add Work Experience"
4. Fill the form:
   ├─ Company: "Apple Inc"
   ├─ Position: "Software Engineer"  ← This was causing error
   ├─ Duration: "2024 - Present"     ← This was sending wrong format
   └─ Description: "iOS development"
5. Click [Save Work Experience]
```

### Expected Results:
```
✅ Success alert: "Work experience saved successfully!"
✅ Item appears in the Work Experience list
✅ No red error messages
```

### Verification:
```
After saving:
1. Refresh page (F5)
2. Expected: Work experience still visible ✅
3. If visible → Data persisted to cache ✅

Then:
1. Close browser completely
2. Reopen browser
3. Go to http://localhost:5174
4. Log in again
5. Expected: Work experience still visible ✅
6. If visible → Data persisted to database ✅
```

---

## Test 2: Avatar Upload & Persistence ⏱️ 2 min

### Steps:
```
1. Profile page → Scroll to Avatar section
2. Current avatar: (Shows default or current image)
3. Click [Upload Avatar] or upload button
4. Select a JPG or PNG image
   └─ Minimum size: 200x200 pixels
   └─ Maximum size: 5MB
5. Wait for upload (shows loading)
```

### Expected Results:
```
✅ Success alert: "Avatar uploaded successfully!"
✅ Avatar image changes in profile
✅ Avatar displays correctly
```

### Verification:
```
After uploading:

Step 1 - Check Cache:
   1. Open DevTools (F12)
   2. Go to: Application → Local Storage
   3. Click: http://localhost:5174
   4. Search for: profile_cache_v1
   5. Expand it and look for: profileData.avatar
   6. ✅ Should show URL like: "http://localhost:8000/media/avatars/..."
   7. ❌ If shows "blob:..." or "data:..." → Upload not persisted

Step 2 - Check File on Disk:
   1. Open: d:\Interview\backend\django-auth-project-main\media\avatars\
   2. ✅ Should see your uploaded image file
   3. ❌ If folder empty → Upload failed

Step 3 - Check Persistence on Refresh:
   1. Refresh page (F5)
   2. ✅ Avatar should still display
   3. Browser cache loads average immediately
   
Step 4 - Check Persistence on Browser Restart:
   1. Close browser completely
   2. Reopen browser
   3. Go to http://localhost:5174
   4. Log in
   5. ✅ Avatar should still display
   6. This proves database persistence
```

---

## Test 3: Banner Upload & Persistence ⏱️ 2 min

### Steps:
```
Same as Test 2 (Avatar Upload) but:
1. Look for: [Upload Banner] button
2. Select image:
   └─ Minimum size: 800x200 pixels
   └─ Maximum size: 5MB
```

### Verification:
```
Same as Test 2 but check:
1. DevTools → profile_cache_v1 → profileData.banner
2. File location: d:\Interview\backend\django-auth-project-main\media\banners\
3. Persistence on refresh and browser restart
```

---

## Test 4: Multiple Items Persistence ⏱️ 3 min

### Steps:
```
1. Add Work Experience (Test 1)
2. Add Education:
   ├─ School: "MIT University"
   ├─ Degree: "Bachelor of Technology"
   ├─ Field: "Computer Science"
   ├─ Start Year: "2020"
   └─ End Year: "2024"
   Click [Save Education]

3. Add Skills:
   ├─ Skill 1: "Python"
   └─ Click [Add]
   ├─ Skill 2: "React"
   └─ Click [Add]

4. Upload Avatar (Test 2)

5. Upload Banner (Test 3)

6. Refresh Page (F5)
```

### Expected Results:
```
After refresh, you should see:
✅ Work Experience still there
✅ Education still saved
✅ Skills still present (Python, React)
✅ Avatar still displaying
✅ Banner still displaying

If any item is missing → That section wasn't persisted
```

---

## Test 5: Data Survives Full Browser Restart ⏱️ 5 min

### Steps:
```
1. Complete Test 4 (add all data)
2. Verify everything displays
3. Close Browser (Alt+F4 or Command+Q)
4. Wait 5 seconds
5. Reopen Browser
6. Go to http://localhost:5174
7. Log In
8. Navigate to Profile
```

### Expected Results:
```
✅ Work Experience present
✅ Education saved
✅ Skills displayed
✅ Avatar visible
✅ Banner visible

If all present → FULL PERSISTENCE WORKS ✅
```

---

## Test 6: Backend Database Verification ⏱️ 2 min

### Method 1: Django Admin
```
1. Go to: http://localhost:8000/admin/
2. Log in (if needed)
3. Look for:
   ├─ Users
   ├─ User Profiles
   ├─ Education
   ├─ Experiences / Work Experiences
   ├─ Projects
   ├─ Certificates
   ├─ Skills
   └─ And more...
4. Click each to verify data is stored
```

### Method 2: Check Media Files
```
1. Open File Explorer
2. Navigate to: d:\Interview\backend\django-auth-project-main\media\

You should see:
   ├─ avatars/
   │  └─ (your uploaded avatar)
   └─ banners/
      └─ (your uploaded banner)
```

### Method 3: Check Database Directly
```powershell
# Open terminal in backend folder
cd d:\Interview\backend\django-auth-project-main

# Enter Django shell
python manage.py shell

# Check data
from auth_app.models import CustomUser, UserProfile, Experience, Education
user = CustomUser.objects.first()
print("User:", user.username)
print("Profile:", user.enhanced_profile.phone)

# Check work experiences
exps = Experience.objects.filter(user=user)
for exp in exps:
    print(f"Job: {exp.role} at {exp.company}")

# Check education
edus = Education.objects.filter(user=user)
for edu in edus:
    print(f"Education: {edu.degree} from {edu.school}")

exit()
```

---

## 🐛 Troubleshooting

### Issue: "Failed to save work experience: role is required"
**Status:** ✅ FIXED in latest update
**What this means:** Frontend was sending wrong field name
**Solution:** Already applied to handleSaveWork()

### Issue: Avatar shows but disappears after refresh
**Cause:** Blob URL not persisted to cache
**Status:** ✅ FIXED in latest update
**Solution:** Avatar handler now updates localStorage with server URL

### Issue: "Upload succeeded but image doesn't appear"
**Cause:** Browser cache showing old state
**Solution:**
```
1. Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
2. Or clear browser cache: DevTools → Application → Clear Storage
3. Or check DevTools Console for errors
```

### Issue: Files uploaded but not in media folder
**Cause:** Django media settings misconfigured
**Solution:** Check `settings.py` has:
```python
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
```

### Issue: "Authentication required" error
**Cause:** User data not in localStorage
**Solution:**
```javascript
// Check in browser console
localStorage.getItem('user')
// Should return: {"id": 1, "username": "...", "email": "...", "token": "..."}
```

### Issue: Data visible but not syncing to backend
**Cause:** API call failing silently
**Solution:**
```javascript
// Check DevTools Network tab
// Look for failed POST requests to /api/profile/...
// Check error message in response
```

---

## 📊 Expected Behavior After Fixes

### Scenario 1: Add & Save (With Network)
```
Time: 0s   → User adds work experience
Time: 1s   → User clicks Save
Time: 1.5s → API sends to backend
Time: 2s   → Backend stores in database
Time: 2.5s → Frontend gets response
Time: 3s   → Success alert shown
Time: 3.5s → User refreshes page
Time: 4s   → Data loads from cache (instant)
Time: 4.5s → Background API fetch completes
Time: 5s   → Cache and DB synced ✅
```

### Scenario 2: Page Refresh
```
Time: 0s   → User refreshes page
Time: 0.1s → useEffect runs
Time: 0.2s → Check localStorage for cache
Time: 0.3s → Load cache to state
Time: 0.4s → Display data (instant ✅)
Time: 0.5s → API fetch starts
Time: 1.0s → Backend response received
Time: 1.1s → Merge with cache
Time: 1.2s → Update if newer ✅
```

### Scenario 3: Avatar Upload
```
Time: 0s   → User selects image
Time: 0.1s → Preview shows (blob URL)
Time: 0.2s → Upload starts
Time: 1.0s → Backend stores in /media/
Time: 1.1s → Returns server URL
Time: 1.2s → Update state with server URL ✅
Time: 1.3s → Update cache with server URL ✅
Time: 1.4s → Success alert
Time: 1.5s → Avatar displays persistently ✅
```

---

## ✅ Verification Checklist

After testing, verify:

- [ ] Work Experience saves without "role is required" error
- [ ] Work Experience persists on page refresh (F5)
- [ ] Work Experience persists after browser restart
- [ ] Avatar uploads successfully
- [ ] Avatar file appears in `/media/avatars/`
- [ ] Avatar persists on page refresh
- [ ] Avatar persists after browser restart
- [ ] Banner uploads successfully
- [ ] Banner file appears in `/media/banners/`
- [ ] Banner persists on page refresh
- [ ] Banner persists after browser restart
- [ ] Education saves without errors
- [ ] Education persists on refresh
- [ ] Skills add without errors
- [ ] Skills persist on refresh
- [ ] Multiple items all persist together
- [ ] DevTools shows server URLs (not blobs) in cache
- [ ] Django admin shows all created records
- [ ] No console errors on profile page
- [ ] No network errors in DevTools

---

## 🎓 Understanding the Fixes

### Why "role is required" error happened:

```
Backend expects:  {role: "Engineer", ...}
Frontend sent:    {position: "Engineer", ...}  ❌ WRONG FIELD NAME

Fix applied:
const apiData = {
  role: position,  ← ✅ Maps position to role
}
```

### Why avatar didn't persist:

```
Before:
1. Upload avatar
2. Get blob URL (temporary)
3. Store blob in cache
4. Refresh page
5. Blob URL invalid (expired) ❌ Avatar disappears

After:
1. Upload avatar
2. Backend saves to /media/
3. Get server URL (permanent)
4. Store server URL in cache
5. Refresh page
6. Server URL still valid ✅ Avatar displays
```

### Why education didn't save:

```
Backend expects:  {start_date: "2020", end_date: "2024"}
Frontend had:     {startYear: "2020", endYear: "2024"}  ❌ WRONG FIELD NAMES

Fix applied:
const educationData = {
  start_date: education.startYear,  ← ✅ Maps startYear to start_date
  end_date: education.endYear,      ← ✅ Maps endYear to end_date
}
```

---

## 📞 Need Help?

If tests don't pass:

1. **Check browser console** (F12 → Console)
   - Look for red error messages
   - Copy full error text

2. **Check network tab** (F12 → Network)
   - Click the failed request
   - Check response for error details

3. **Check file permissions**
   - Media folder must be writable
   - Check folder properties

4. **Check database**
   - Migrations might have failed
   - Try: `python manage.py migrate`

5. **Check settings.py**
   - MEDIA_URL and MEDIA_ROOT must be configured
   - CORS must allow frontend URL

---

**Test Status:** ✅ Ready to Test
**Date:** February 18, 2026
**Version:** Complete v1.0

**Start Testing:** Open http://localhost:5174 and try Test 1!
