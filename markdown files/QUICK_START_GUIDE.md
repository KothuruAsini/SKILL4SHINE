# Quick Start Guide - Resume Builder with Internships & Profile Links

## ⚡ 30-Second Setup

### For Backend:
```bash
cd d:\Interview\backend\django-auth-project-main
pip install -r requirements.txt
python manage.py runserver
```

### For Frontend:
```bash
cd d:\Interview\frontend\skillhire-project
npm start
```

✅ Done! The resume builder now has internships, profile links, and working DOC downloads.

---

## What's New?

### 1. Internships Section
- **Where**: Left panel, between Experience and Education
- **What**: Add internship entries with company, role, dates, description
- **How**: Click "Add Internship" → Fill form → Click "Add"
- **Download**: Shows in PDF and DOC exports

### 2. Profile Links Section
- **Where**: Left panel, after Certifications
- **What**: Add coding platform profiles (GitHub, LeetCode, etc.)
- **How**: Click "Add Profile Link" → Enter platform & URL → Click "Add"
- **Download**: Shows as clickable links in exports

### 3. DOC Download Fixed
- **Before**: "Failed to download" error
- **After**: Generates proper Word document
- **Click**: "Download DOC" button works instantly

---

## Step-by-Step First Run

### 1. Install Backend Dependencies
```bash
cd d:\Interview\backend\django-auth-project-main
pip install python-docx weasyprint
# Or just run: pip install -r requirements.txt
```

### 2. Start Backend Server
```bash
python manage.py runserver
# Should see: Starting development server at http://127.0.0.1:8000/
```

### 3. Start Frontend (in new terminal)
```bash
cd d:\Interview\frontend\skillhire-project
npm start
# Should see: Compiled successfully!
```

### 4. Open Browser
- Navigate to: `http://localhost:3000`
- Go to Profile → Resume Builder
- You should see new sections!

---

## Test the New Features

### Test Internships:
1. Scroll to "Internships" section
2. Click "Add Internship"
3. Fill in:
   - Company: "Google"
   - Position: "Software Engineer Intern"
   - Duration: "Summer 2023"
   - Description: "Developed features for Search"
4. Click "Add"
5. Verify it appears in resume preview on the right
6. Click trash icon to delete if needed

### Test Profile Links:
1. Scroll to "Profile Links" section
2. Click "Add Profile Link"
3. Fill in:
   - Platform: "GitHub"
   - URL: "https://github.com/yourusername"
4. Click "Add"
5. Verify it appears in resume with clickable link
6. Click the link - should open in new tab

### Test DOC Download:
1. Click "Download DOC" button
2. File should download as `.docx`
3. Open the file in Word or Google Docs
4. Verify resume content including new sections

---

## If Something Doesn't Work

### DOC Download Shows Error
**Problem**: "DOCX export requires python-docx"
```bash
# Fix: Install python-docx
pip install python-docx
```

### Internship/Profile Link Not Showing
**Problem**: Form doesn't add entry
**Checks**:
1. Are all required fields filled? (Some fields might be required)
2. Click browser console: Ctrl+Shift+I → Check for errors
3. Try refreshing page (Ctrl+R)

### Can't Connect to Backend
**Problem**: Downloads fail or show 500 error
**Checks**:
1. Is Django running? (Should see message in Django terminal)
2. Check URL is `http://localhost:8000`
3. Check CORS is enabled in Django settings

### Data Not Saving
**Problem**: Added internship but disappeared after refresh
**Checks**:
1. Check if you clicked the "Save Resume" button
2. Try clicking "Save Resume" explicitly
3. Check browser Storage: F12 → Application → Local Storage

---

## Key Files Modified

| File | What Changed | Why |
|------|-------------|-----|
| ResumeBuilder.jsx | Added 2 new sections | New features |
| ResumeBuilder.css | Added styling | New features |
| resume_api_views.py | Fixed download | Bug fix |
| requirements.txt | Added 2 packages | Dependencies |

---

## Useful Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Start Django
python manage.py runserver

# Start React
npm start

# Install specific package
pip install python-docx

# Check what's installed
pip list | grep -i docx

# Kill process on port 8000 (Django)
netstat -ano | findstr :8000

# Kill process on port 3000 (React)  
netstat -ano | findstr :3000
```

---

## Features At a Glance

### Internships ✅
- [x] Add multiples entries
- [x] Show in resume preview
- [x] Delete entries
- [x] Export to PDF
- [x] Export to DOC
- [x] Auto-save data

### Profile Links ✅
- [x] Add any platform
- [x] Clickable URLs
- [x] Show in resume
- [x] Delete entries
- [x] Export to PDF
- [x] Export to DOC
- [x] Auto-save data

### Downloads ✅
- [x] PDF download working
- [x] DOC download working (now fixed!)
- [x] Both include new sections
- [x] Proper filenames

---

## Common Tasks

### Add an Internship
1. Click "Add Internship" button
2. Fill in the 4 fields
3. Click "Add" button
4. It appears in preview immediately

### Add a Profile Link
1. Click "Add Profile Link" button
2. Enter platform name and URL
3. Click "Add" button
4. Link appears with platform name

### Delete an Entry
1. Find the entry in the list
2. Click the trash icon on the right
3. Entry removed

### Download Resume
1. **PDF**: Click "Download PDF" → Opens PDF viewer
2. **DOC**: Click "Download DOC" → Opens in Word

### Save Resume
1. Make all your edits
2. Scroll to top
3. Click "Save Resume" button
4. See success message

---

## Browser Requirements

✅ Chrome/Chromium Edge 90+  
✅ Firefox 88+  
✅ Safari 14+  
✅ Opera 76+

---

## Default Sample Data

### Internships (Pre-filled):
- Company: "Tech Startup"
- Position: "Software Engineering Intern"
- Duration: "2020 - 2021"
- Description: "Developed features and fixed bugs in React application"

### Profile Links (Pre-filled):
- GitHub: https://github.com
- LeetCode: https://leetcode.com

You can delete these and add your own!

---

## Troubleshooting Checklist

- [ ] Backend pip packages installed (`pip install -r requirements.txt`)
- [ ] Django server running (`python manage.py runserver`)
- [ ] React app running (`npm start`)
- [ ] Browser opens to localhost:3000
- [ ] Can navigate to Resume Builder
- [ ] Can see "Internships" section
- [ ] Can see "Profile Links" section
- [ ] Can add/delete internships
- [ ] Can add/delete profile links
- [ ] PDF download works
- [ ] DOC download works
- [ ] Resume saves data
- [ ] Data persists after refresh

If all ✅ then you're good to go!

---

## Need Help?

### Check Logs:
**Django Errors**: Check terminal where Django is running
**React Errors**: Check browser console (F12)
**Download Errors**: Check browser console Network tab

### Common Error Messages:
- "DOCX export requires python-docx" → Run `pip install python-docx`
- "Cannot GET /api/resume/..." → Check Django is running
- "Failed to load resume" → Check backend connection
- "Blob is empty" → Try again, or check browser storage

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Start both servers
3. ✅ Test new sections
4. ✅ Try downloading
5. ✅ Add your real internships
6. ✅ Add your real profile links
7. ✅ Download and verify
8. ✅ Share your resume!

---

## Success Indicators

You'll know everything is working when:
✅ Resume has "Internships" section you can edit
✅ Resume has "Profile Links" section you can edit  
✅ Can download PDF successfully
✅ Can download DOC successfully
✅ DOC opens in Word cleanly
✅ Data saves when you click "Save Resume"

**Congratulations! You're ready to use the enhanced Resume Builder! 🎉**
