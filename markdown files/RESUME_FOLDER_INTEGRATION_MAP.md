# Resume Folder Integration Guide

## 📁 WHAT'S IN `d:\Interview\resume\` FOLDER

```
d:\Interview\resume\
├── App.tsx                    ← Main Resume Builder Component
├── index.html                 ← Entry point HTML
├── index.tsx                  ← React root
├── types.ts                   ← TypeScript types for resume data
├── constants.ts               ← Default data and template definitions
├── geminiService.ts           ← AI parsing and enhancement (Gemini API)
├── metadata.json              ← Package metadata
├── package.json               ← Dependencies
├── vite.config.ts             ← Vite build config
├── tsconfig.json              ← TypeScript config
├── .env.local                 ← Environment variables (API keys)
├── .gitignore                 ← Git ignore rules
├── README.md                  ← Documentation
│
└── components/
    ├── Icons.tsx              ← Icon components
    ├── ResumePreview.tsx       ← Resume preview/rendering
    ├── SectionForm.tsx         ← Form inputs for sections
    └── TemplateSelector.tsx    ← Template selection UI
```

---

## 🎯 HOW IT WORKS

### User Flow:
```
Sidebar: Click "Resume & Cover Letter"
           ↓
Route: /student/resume
           ↓
ResumeCoverLetter Component
           ↓
Shows 3 Views:
  1. LANDING → "EliteResume AI" title + Start Button
  2. SELECTION → Create Fresh or Smart Import
  3. BUILDER → Form editor + Live preview
```

---

## 📊 FEATURES IN RESUME BUILDER

### Views:
1. **LANDING** - Welcome screen with branding
2. **SELECTION** - Choose: Create Fresh or Smart Import
3. **BUILDER** - Main form with live preview

### AI Capabilities:
- ✅ Parse existing resume text (Gemini API)
- ✅ Enhance resume sections (Professional summary, work descriptions)
- ✅ Extract structure automatically

### Resume Components:
- ✅ Personal Info (name, email, phone, location, website)
- ✅ Professional Summary
- ✅ Work Experience (multiple entries)
- ✅ Education (multiple entries)
- ✅ Projects (with links and tech stack)
- ✅ Skills & Tools
- ✅ Languages
- ✅ Certifications
- ✅ Social Links
- ✅ Achievements
- ✅ Internships

### Templates:
- ✅ Classic (default)
- ✅ Engineering Classic
- ✅ Engineering Modern
- ✅ ModernCV
- ✅ SB2Nov (ATS-friendly)

---

## 🔗 INTEGRATION STEPS

### Step 1: Update Sidebar.jsx
Change the route from `/student/resume` to directly point to the resume builder:

```jsx
<SidebarItem 
  to="/student/resume" 
  icon={<FileText />} 
  label="Resume & Cover Letter" 
  expanded={expanded} 
/>
```
(Keep as is - already correct)

### Step 2: Update App.jsx Route
Keep the existing route:

```jsx
<Route
  path="/student/resume"
  element={
    user && user.role === 'student' ? (
      <ResumeCoverLetter user={user} onLogout={handleLogout} />
    ) : (
      <Navigate to="/" replace />
    )
  }
/>
```

### Step 3: Create ResumeCoverLetter Component
Create: `src/pages/ResumeCoverLetter/ResumeCoverLetterBuilder.jsx`

This component should:
- Import the resume builder logic from `d:\Interview\resume\`
- Integrate with the SkillHire UI
- Handle authentication
- Save data to backend (UserDocument model)

---

## 📝 FILE-BY-FILE MAPPING

| Resume Folder File | SkillHire Location | Purpose |
|---|---|---|
| `App.tsx` | `pages/ResumeCoverLetter/ResumeCoverLetterBuilder.jsx` | Main builder UI |
| `types.ts` | `types/resumeTypes.ts` | TypeScript interfaces |
| `constants.ts` | `constants/resumeConstants.ts` | Default data |
| `geminiService.ts` | `services/geminiService.ts` | AI parsing/enhancement |
| `components/` | `components/Resume/` | Reusable components |

---

## 🔌 CONNECTION POINTS

### Sidebar → Route → Component Flow:

```
Sidebar.jsx (Line 70)
  ↓ to="/student/resume"
  ↓
App.jsx (Lines 330-338)
  ↓ Renders ResumeCoverLetter component
  ↓
pages/ResumeCoverLetter/ResumeCoverLetterBuilder.jsx
  ↓ Integrates d:\Interview\resume\ builder logic
  ↓
Shows resume builder UI with AI enhancement
```

---

## 💾 DATABASE STORAGE

The resume builder should save to backend:

### Backend API Endpoint:
```
POST /auth/api/profile/save-resume/
Headers: Authorization: Bearer {token}
Body: { title, content (HTML) }
Response: { success, message, document_id }
```

### Database Model:
```python
class UserDocument(models.Model):
    user = ForeignKey(CustomUser)
    doc_type = CharField(choices=['resume', 'cover_letter'])
    title = CharField(max_length=200)
    content = TextField()  # HTML/JSON resume data
    file_path = CharField(max_length=500)
    created_at = DateTimeField(auto_now_add=True)
```

---

## 🚀 SETUP INSTRUCTIONS

### 1. Copy Resume Builder Files
Copy all files from `d:\Interview\resume\` to `d:\Interview\frontend\skillhire-project\src\pages\ResumeCoverLetter\`

### 2. Install Dependencies (if needed)
The resume builder uses:
- React 19
- TypeScript
- Tailwind CSS
- @google/genai (Gemini API)

Add to `package.json` if missing:
```json
{
  "dependencies": {
    "@google/genai": "^1.40.0"
  }
}
```

### 3. Set Environment Variable
Add to `.env.local` in skillhire-project root:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

### 4. Update Imports
In the copied App.tsx, update imports from:
```tsx
import { ResumeData, AppView, TemplateType } from './types';
```
To:
```tsx
import { ResumeData, AppView, TemplateType } from '../../pages/ResumeCoverLetter/types';
```

---

## ✅ VERIFICATION CHECKLIST

- [ ] Sidebar link points to `/student/resume`
- [ ] App.jsx has route for `/student/resume`
- [ ] ResumeCoverLetter component imports resume builder
- [ ] All TypeScript types imported correctly
- [ ] Gemini API configured in .env.local
- [ ] Components folder copied to skillhire-project
- [ ] Database model ready for storing resumes
- [ ] Backend API endpoints available

---

## 🎯 CURRENT STATE

### Sidebar Route:
✅ `/student/resume` - Points to ResumeCoverLetter component

### What Needs To Happen:
1. Integrate resume builder into ResumeCoverLetter component
2. Connect to backend API for saving
3. Add Gemini API configuration
4. Test AI parsing and enhancement features

---

## 📂 EXACT FOLDER STRUCTURE TO CREATE

```
src/pages/ResumeCoverLetter/
├── ResumeCoverLetterBuilder.jsx  ← Main component (from resume/App.tsx)
├── types.ts                       ← From resume/types.ts
├── constants.ts                   ← From resume/constants.ts
├── geminiService.ts               ← From resume/geminiService.ts
├── ResumeCoverLetter.css          ← Current CSS (keep)
├── ResumeCoverLetter.jsx          ← Current wrapper (keep)
│
└── components/
    ├── Icons.tsx                  ← From resume/components/Icons.tsx
    ├── ResumePreview.tsx           ← From resume/components/ResumePreview.tsx
    ├── SectionForm.tsx             ← From resume/components/SectionForm.tsx
    └── TemplateSelector.tsx        ← From resume/components/TemplateSelector.tsx
```

---

## 🔄 FLOW SUMMARY

```
User clicks "Resume & Cover Letter" sidebar
        ↓
Route: /student/resume (Sidebar.jsx line 70)
        ↓
App.jsx route handler (lines 330-338)
        ↓
<ResumeCoverLetter /> component
        ↓
Loads resume builder (from d:\Interview\resume\ files)
        ↓
Shows LANDING view
        ↓
User clicks "Start Building"
        ↓
Shows SELECTION view (Create Fresh / Smart Import)
        ↓
User chooses option
        ↓
Shows BUILDER view (Resume editor + preview)
        ↓
User fills form and clicks Save
        ↓
Calls API: POST /auth/api/profile/save-resume/
        ↓
Stores in UserDocument table
        ↓
Shows success message
```

---

## 📦 WHAT'S IN THE RESUME FOLDER (FILES TO COPY)

1. **App.tsx** (242 lines)
   - Main builder logic
   - All 3 views (LANDING, SELECTION, BUILDER)
   - AI parsing and enhancement
   - Export/print functionality

2. **types.ts** (88 lines)
   - TypeScript interfaces
   - PersonalInfo, Experience, Education, Project, etc.
   - AppView enum (LANDING, SELECTION, BUILDER)
   - TemplateType enum

3. **constants.ts** (60 lines)
   - INITIAL_RESUME_DATA - default resume structure
   - TEMPLATES - list of available templates

4. **geminiService.ts**
   - parseResumeText() - AI parsing
   - enhanceResumeSection() - AI enhancement

5. **components/Icons.tsx**
   - Icon components used throughout

6. **components/ResumePreview.tsx**
   - Resume preview rendering
   - Multiple template layouts

7. **components/SectionForm.tsx**
   - Form inputs for each section
   - Dynamic field additions

8. **components/TemplateSelector.tsx**
   - Template selection UI

---

## ✨ KEY FEATURES TO PRESERVE

- ✅ AI-powered parsing (Gemini API)
- ✅ Multiple templates
- ✅ Live preview
- ✅ Export/Print functionality
- ✅ Real-time synchronization
- ✅ ATS-friendly layouts

---

Ready to proceed with integration?
