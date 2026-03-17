# RESUME FOLDER - DETAILED FILE BREAKDOWN

## 📂 COMPLETE FILE LISTING WITH PURPOSES

### ROOT LEVEL FILES

#### 1. **index.html** (Entry Point)
**Location:** `d:\Interview\resume\index.html`

**Purpose:** Main HTML entry point for the resume builder

**Contains:**
- Tailwind CSS CDN
- Google Fonts (Inter, Playfair Display, JetBrains Mono)
- Print styles
- React import map
- Root div #root for React
- Link to `/index.tsx`

**Usage:** Browser loads this file first

---

#### 2. **index.tsx** (React Root)
**Location:** `d:\Interview\resume\index.tsx`

**Purpose:** React application entry point

**Contains:**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
```

**Usage:** Mounts React app to DOM

---

#### 3. **App.tsx** (Main Component) ⭐ IMPORTANT
**Location:** `d:\Interview\resume\App.tsx`
**Size:** 242 lines

**Purpose:** Main Resume Builder component with all logic

**Features:**
- View management: LANDING, SELECTION, BUILDER
- Resume data state management
- AI enhancement (Gemini API)
- AI parsing (Gemini API)
- Template selection
- Export/Print functionality
- Import from text

**State Variables:**
```typescript
- view: 'LANDING' | 'SELECTION' | 'BUILDER'
- resumeData: ResumeData (all resume info)
- template: TemplateType (current template)
- isEnhancing: boolean
- isParsing: boolean
- isRendering: boolean
- importText: string
```

**Key Functions:**
```typescript
handleEnhance()      - AI enhance resume sections
handleParse()        - AI parse resume from text
handleRender()       - Render resume with animation
handleExport()       - Print/export resume
handleImportClick()  - Switch to import view
```

**Views Rendered:**
1. **LANDING View** - Welcome screenecho
2. **SELECTION View** - Create Fresh or Import
3. **BUILDER View** - Form + Preview editor

---

#### 4. **types.ts** (TypeScript Types) ⭐ IMPORTANT
**Location:** `d:\Interview\resume\types.ts`
**Size:** 88 lines

**Purpose:** All TypeScript interfaces for resume data

**Interfaces:**
```typescript
PersonalInfo {
  fullName, location, email, phone, website
}

Experience {
  id, company, role, location, startDate, endDate, description
}

Education {
  id, school, degree, location, graduationDate, gpa
}

Project {
  id, name, description, link, techStack
}

Certification {
  id, name, issuer, date
}

SocialLink {
  id, platform, url
}

Internship {
  id, company, position, startDate, endDate, description
}

ResumeData {
  personalInfo, summary, experience, education, projects,
  skills, toolsAndTech, languages, certifications, socialLinks,
  achievements, internships
}

AppView = 'LANDING' | 'SELECTION' | 'BUILDER'

TemplateType {
  CLASSIC, ENGINEERING_CLASSIC, ENGINEERING_MODERN,
  MODERNCV, SB2NOV
}
```

---

#### 5. **constants.ts** (Default Data) ⭐ IMPORTANT
**Location:** `d:\Interview\resume\constants.ts`
**Size:** 60 lines

**Purpose:** Default values and template definitions

**Exports:**
```typescript
INITIAL_RESUME_DATA: ResumeData {
  personalInfo: { default values }
  summary: default text
  experience: []
  education: []
  projects: []
  skills: ['React', 'TypeScript', 'Node.js']
  toolsAndTech: ['Docker', 'AWS', 'Git', 'PostgreSQL']
  languages: ['English (Native)', 'Spanish (Professional)']
  certifications: []
  socialLinks: []
  achievements: []
  internships: []
}

TEMPLATES: [
  { CLASSIC, ENGINEERING_CLASSIC, ENGINEERING_MODERN,
    MODERNCV, SB2NOV }
]
```

---

#### 6. **geminiService.ts** (AI Service) ⭐ IMPORTANT
**Location:** `d:\Interview\resume\geminiService.ts`

**Purpose:** Integrate with Google Gemini API for AI features

**Functions:**
```typescript
parseResumeText(text: string): Promise<ResumeData>
  - Takes raw resume text
  - Uses Gemini API to parse and structure
  - Returns parsed ResumeData object

enhanceResumeSection(section: string, content: string): Promise<string>
  - Takes section name and content
  - Uses Gemini API to improve writing
  - Returns enhanced text
```

**Requires:**
- VITE_GEMINI_API_KEY environment variable
- @google/genai package

---

#### 7. **package.json**
**Location:** `d:\Interview\resume\package.json`

**Purpose:** NPM dependencies and scripts

**Key Dependencies:**
```json
{
  "react": "^19.2.4",
  "react-dom": "^19.2.4",
  "@google/genai": "^1.40.0"
}
```

---

#### 8. **vite.config.ts**
**Location:** `d:\Interview\resume\vite.config.ts`

**Purpose:** Vite build configuration

**Contains:** Build optimization settings

---

#### 9. **tsconfig.json**
**Location:** `d:\Interview\resume\tsconfig.json`

**Purpose:** TypeScript compiler configuration

---

#### 10. **.env.local**
**Location:** `d:\Interview\resume\.env.local`

**Purpose:** Environment variables (API keys)

**Required Variables:**
```
VITE_GEMINI_API_KEY=your_api_key_here
```

---

#### 11. **metadata.json**
**Location:** `d:\Interview\resume\metadata.json`

**Purpose:** Package metadata

---

#### 12. **.gitignore**
**Location:** `d:\Interview\resume\.gitignore`

**Purpose:** Git ignore patterns (node_modules, etc.)

---

#### 13. **README.md**
**Location:** `d:\Interview\resume\README.md`

**Purpose:** Project documentation

---

### COMPONENTS FOLDER

#### **components/Icons.tsx**
**Location:** `d:\Interview\resume\components\Icons.tsx`

**Purpose:** Reusable icon components

**Exports:**
```typescript
SparklesIcon, DownloadIcon, CheckIcon, ArrowLeft,
FileText, UserPlus, RotateCw, SearchMinus, SearchPlus,
and more...
```

**Usage:**
```tsx
import { SparklesIcon } from './components/Icons';
<SparklesIcon /> // Renders SVG icon
```

---

#### **components/ResumePreview.tsx**
**Location:** `d:\Interview\resume\components\ResumePreview.tsx`

**Purpose:** Live resume preview with multiple template layouts

**Props:**
```typescript
{
  resumeData: ResumeData,     // Resume data to display
  template: TemplateType,      // Which template to use
  isRendering: boolean,        // Loading state
}
```

**Templates Supported:**
- Classic
- Engineering Classic
- Engineering Modern
- ModernCV
- SB2Nov (ATS-friendly)

**Features:**
- Live preview as user types
- Multiple layout options
- Print-friendly CSS
- Responsive design

---

#### **components/SectionForm.tsx**
**Location:** `d:\Interview\resume\components\SectionForm.tsx`

**Purpose:** Dynamic form inputs for resume sections

**Handles:**
- Personal Information fields
- Experience entries (add/remove)
- Education entries (add/remove)
- Projects (add/remove)
- Skills input
- Languages
- Certifications
- Social links

**Features:**
- AI Enhancement button for each section
- Add/remove buttons
- Dynamic field validation
- Real-time updates to parent state

---

#### **components/TemplateSelector.tsx**
**Location:** `d:\Interview\resume\components\TemplateSelector.tsx`

**Purpose:** UI for selecting resume templates

**Features:**
- Grid layout of template options
- Preview of each template
- Click to select
- Visual indication of active template

---

## 🔄 DATA FLOW IN RESUME BUILDER

```
App.tsx (Main component)
├── State: resumeData, template, view
│
├── If view === 'LANDING'
│   └── Show: Welcome screen + Start button
│
├── If view === 'SELECTION'
│   ├── Show: Create Fresh button
│   ├── Show: Smart Import textarea
│   └── On parse: handleParse() → calls geminiService.parseResumeText()
│       ↓ Updates resumeData
│       ↓ Sets view to 'BUILDER'
│
└── If view === 'BUILDER'
    ├── Left Column: SectionForm.tsx
    │   ├── Shows all form fields
    │   ├── On change: handleInputChange() → Updates resumeData
    │   ├── On enhance: handleEnhance() → calls geminiService.enhanceResumeSection()
    │   └── Buttons: Add/Remove items, AI enhance
    │
    └── Right Column: ResumePreview.tsx
        ├── Shows: Live resume preview
        ├── Uses: Current template type
        ├── Updates: In real-time as form changes
        ├── Top nav: Back, Template selector, Export button
        └── On export: handleExport() → window.print()
```

---

## 💾 DATA STRUCTURE EXAMPLE

```typescript
const resumeData: ResumeData = {
  personalInfo: {
    fullName: "John Doe",
    location: "San Francisco, CA",
    email: "john@example.com",
    phone: "+1 (555) 123-4567",
    website: "https://johndoe.com"
  },
  summary: "Experienced Software Engineer...",
  experience: [
    {
      id: "exp-1",
      company: "Tech Corp",
      role: "Senior Engineer",
      location: "San Francisco",
      startDate: "2022-01",
      endDate: "Present",
      description: "Led team of 5 developers..."
    }
  ],
  education: [
    {
      id: "edu-1",
      school: "MIT",
      degree: "BS Computer Science",
      location: "Cambridge, MA",
      graduationDate: "2018-05",
      gpa: "3.8"
    }
  ],
  projects: [
    {
      id: "proj-1",
      name: "Project Name",
      description: "Description",
      link: "https://github.com/...",
      techStack: "React, Node.js, MongoDB"
    }
  ],
  skills: ["React", "TypeScript", "Node.js", "Python"],
  toolsAndTech: ["Docker", "AWS", "Git", "PostgreSQL"],
  languages: ["English", "Spanish"],
  certifications: [],
  socialLinks: [],
  achievements: [],
  internships: []
}
```

---

## 🎯 HOW EACH FILE CONNECTS

```
INDEX.HTML (Browser loads)
    ↓
INDEX.TSX (Mounts React)
    ↓
APP.TSX (Main component with all logic)
    ├─ Reads CONSTANTS.TS (default data)
    ├─ Uses TYPES.TS (TypeScript interfaces)
    ├─ Calls GEMINISERVICE.TS (AI features)
    │   └─ Uses VITE_GEMINI_API_KEY from .ENV.LOCAL
    │
    └─ Renders components:
        ├─ TEMPLATESELEC TOR.TSX (if in SELECTION view)
        ├─ SECTIONFORM.TSX (if in BUILDER view)
        ├─ RESUMEPREVIEW.TSX (if in BUILDER view)
        └─ ICONS.TSX (icons throughout)
```

---

## 📋 SUMMARY TABLE

| File | Type | Purpose | Lines | Critical? |
|------|------|---------|-------|-----------|
| index.html | HTML | Entry point | ~50 | ⭐ |
| index.tsx | JSX | React root | ~17 | ⭐ |
| App.tsx | TSX | Main logic | 242 | ⭐⭐⭐ |
| types.ts | TS | Interfaces | 88 | ⭐⭐ |
| constants.ts | TS | Defaults | 60 | ⭐ |
| geminiService.ts | TS | AI API | ? | ⭐⭐ |
| Icons.tsx | TSX | Icons | ? | ✅ |
| ResumePreview.tsx | TSX | Preview | ? | ⭐ |
| SectionForm.tsx | TSX | Forms | ? | ⭐ |
| TemplateSelector.tsx | TSX | Templates | ? | ✅ |
| package.json | JSON | Dependencies | ~30 | ⭐ |
| vite.config.ts | TS | Build config | ~10 | ✅ |
| tsconfig.json | JSON | TS config | ~20 | ✅ |
| .env.local | ENV | API keys | ~1 | ⭐ |

---

## ✅ TO USE THESE FILES

1. **Copy all files** from `d:\Interview\resume\` to your project
2. **Update imports** if changing folder structure
3. **Set API key** in `.env.local`: `VITE_GEMINI_API_KEY=your_key`
4. **Install @google/genai** if not already installed
5. **Import App.tsx** into your main component
6. **Connect to backend** for saving resumes

---

Everything you need is in the resume folder! Just copy the files and integrate them. 🚀
