# 🚀 RESUME BUILDER - SETUP & RUN GUIDE

## ✅ WHAT WAS DONE

Updated `ResumeCoverLetter.jsx` to link to the EliteResume AI Builder which runs on **port 3000**.

---

## 🎯 HOW TO MAKE IT WORK

You need to run **TWO servers** simultaneously:

### Server 1: Main SkillHire App (Port 5173 or default)
### Server 2: Resume Builder (Port 3000)

---

## 📋 STEP-BY-STEP SETUP

### STEP 1: Start the Resume Builder

Open **Terminal 1** (PowerShell):

```powershell
# Navigate to resume folder
cd "d:\Interview\resume"

# Install dependencies (first time only)
npm install

# Start the resume builder
npm run dev
```

**Expected Output:**
```
VITE v6.2.0  ready in XXX ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
➜  press h + enter to show help
```

✅ **Resume Builder is now running on http://localhost:3000**

---

### STEP 2: Start the Main SkillHire App

Open **Terminal 2** (PowerShell) - Keep Terminal 1 running!

```powershell
# Navigate to skillhire frontend
cd "d:\Interview\frontend\skillhire-project"

# Start the main app (if not already running)
npm run dev
```

**Expected Output:**
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
```

✅ **Main app is now running on http://localhost:5173**

---

### STEP 3: Test It

1. Open browser: http://localhost:5173
2. Login to your account
3. Click **"Resume & Cover Letter"** in the sidebar
4. Click **"Launch Builder"** on the EliteResume AI card
5. A new tab opens with the resume builder ✅

---

## 🎨 WHAT USERS WILL SEE

### In Main App (http://localhost:5173):
```
┌─────────────────────────────────────┐
│  Resume & Cover Letter Generator    │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────────┐  ┌──────────────┐│
│  │ EliteResume  │  │ Generate     ││
│  │ AI Builder   │  │ Cover Letter ││
│  │              │  │              ││
│  │ [Launch ⮕]   │  │ [Get Started]││
│  └──────────────┘  └──────────────┘│
│                                     │
│  Features: AI Parsing, Enhancement  │
└─────────────────────────────────────┘
```

### When They Click "Launch Builder":
- **New tab opens** → http://localhost:3000
- Shows: "EliteResume AI" welcome screen
- Full-featured resume builder with AI

---

## 🔧 CONFIGURATION OPTIONS

### Option 1: Open in New Tab (Current)
**Status**: ✅ Already configured

Users click "Launch Builder" → Opens resume builder in new tab

**Best for**: Keeping apps separate, cleaner experience

---

### Option 2: Embedded iframe (Alternative)

To show resume builder embedded inside SkillHire:

**Edit**: `ResumeCoverLetter.jsx` (Line ~14)

**Change**:
```jsx
const handleResumeClick = () => {
    // Comment out this line:
    // window.open('http://localhost:3000', '_blank');
    
    // Uncomment this line:
    setShowResumeBuilder(true);
};
```

**Result**: Resume builder shows embedded in the main app

**Best for**: Seamless integration, no context switching

---

## ✅ VERIFICATION CHECKLIST

- [ ] Terminal 1: Resume builder running on port 3000
- [ ] Terminal 2: Main app running on port 5173
- [ ] Browser: Can access http://localhost:3000 directly
- [ ] Browser: Can access http://localhost:5173
- [ ] Logged in to SkillHire account
- [ ] Click sidebar "Resume & Cover Letter" → Shows options
- [ ] Click "Launch Builder" → New tab opens ✅
- [ ] Resume builder loads without errors
- [ ] All features work (AI parsing, enhancement, templates)

---

## 🔍 TROUBLESHOOTING

### Issue 1: "Cannot connect to localhost:3000"
**Cause**: Resume builder not running
**Fix**: 
```powershell
cd "d:\Interview\resume"
npm install
npm run dev
```

---

### Issue 2: "Port 3000 already in use"
**Cause**: Another app using port 3000
**Fix**: Stop other app or change port

**Change Port in Resume Builder:**
Edit `d:\Interview\resume\vite.config.ts`:
```typescript
server: {
  port: 3001, // Change from 3000
  host: '0.0.0.0',
},
```

Then update `ResumeCoverLetter.jsx` to use `http://localhost:3001`

---

### Issue 3: New tab opens but shows blank page
**Cause**: Resume builder not fully loaded
**Fix**: 
- Check Terminal 1 for errors
- Check browser console (F12) for JavaScript errors
- Verify dependencies installed: `npm install` in resume folder

---

### Issue 4: GEMINI_API_KEY error
**Cause**: Missing API key for AI features
**Fix**: 
```powershell
# In d:\Interview\resume\ folder
# Create or edit .env.local file
echo "GEMINI_API_KEY=your_api_key_here" > .env.local
```

Get API key: https://makersuite.google.com/app/apikey

**Note**: Resume builder works without API key, but AI features won't work

---

## 📊 ARCHITECTURE

```
┌─────────────────────────────────────────────────┐
│          USER'S BROWSER                         │
│                                                 │
│  Tab 1: http://localhost:5173 (SkillHire)     │
│  ├─ Main app                                    │
│  ├─ Sidebar → Resume & Cover Letter           │
│  └─ Click "Launch Builder" button              │
│      ↓                                          │
│  Tab 2: http://localhost:3000 (Resume Builder)│
│  ├─ EliteResume AI                             │
│  ├─ AI parsing & enhancement                   │
│  └─ 5 professional templates                   │
│                                                 │
└─────────────────────────────────────────────────┘

Backend Servers:
Terminal 1: npm run dev (in d:\Interview\resume)
  → Serves http://localhost:3000

Terminal 2: npm run dev (in skillhire-project)
  → Serves http://localhost:5173
```

---

## 🎯 QUICK START COMMANDS

### Start Everything (2 Terminals):

**Terminal 1** - Resume Builder:
```powershell
cd "d:\Interview\resume"
npm install  # First time only
npm run dev
```

**Terminal 2** - Main App:
```powershell
cd "d:\Interview\frontend\skillhire-project"
npm run dev
```

**Browser**:
```
http://localhost:5173 → Login → Sidebar → Resume & Cover Letter → Launch Builder
```

---

## 📝 WHAT WAS CHANGED

### File: `ResumeCoverLetter.jsx`
**Location**: `d:\Interview\frontend\skillhire-project\src\pages\ResumeCoverLetter\ResumeCoverLetter.jsx`

**Changes**:
1. ✅ Added `ExternalLink` icon import
2. ✅ Added state for embedded mode: `showResumeBuilder`
3. ✅ Updated `handleResumeClick()` to open http://localhost:3000 in new tab
4. ✅ Added iframe component for embedded mode (optional)
5. ✅ Updated card text to "EliteResume AI Builder" with AI features
6. ✅ Updated features section to highlight AI capabilities

---

## ✨ FEATURES NOW AVAILABLE

When users click "Resume & Cover Letter" → "Launch Builder":

- ✅ **AI-Powered Parsing** - Paste resume text → AI structures it
- ✅ **Content Enhancement** - AI improves writing ✨
- ✅ **5 Professional Templates** - Classic, Engineering, ModernCV, etc.
- ✅ **Live Preview** - See changes in real-time
- ✅ **Smart Import** - Import existing resumes
- ✅ **Export/Print** - Download or print resumes
- ✅ **ATS-Friendly** - Optimized for applicant tracking systems

---

## 🎉 SUCCESS!

If both terminals show:
```
Terminal 1: ✅ Vite server running on http://localhost:3000
Terminal 2: ✅ Vite server running on http://localhost:5173
```

And clicking "Launch Builder" opens the resume app → **You're all set!** 🚀

---

## 📞 QUICK HELP

| Problem | Solution |
|---------|----------|
| Port 3000 in use | Change port in vite.config.ts |
| Resume builder blank | Check Terminal 1 for errors |
| Can't click button | Verify React app running |
| API errors | Add GEMINI_API_KEY to .env.local |
| New tab doesn't open | Check popup blocker |

---

**Now run both servers and test!** ✅
