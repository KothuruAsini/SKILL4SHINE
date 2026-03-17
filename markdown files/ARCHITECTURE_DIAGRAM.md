# Profile Page Integration - Visual Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Application                    │
│                   (skillhire-project/src)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                         ┌────────────┐
                         │  App.jsx   │
                         ├────────────┤
                         │  Routes    │
                         └────────────┘
                              │
                    ┌─────────┼─────────┐
                    │         │         │
                    ▼         ▼         ▼
            /student/    /interview/    /recruiter/
            profile      profile        profile
                    │         │
                    └─────┬───┘
                          ▼
                  ┌──────────────────┐
                  │  ProfileIndex    │
                  │  (index.jsx)     │
                  └──────────────────┘
                    Manages 3 Views
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
   ┌─────────┐     ┌────────────┐    ┌──────────┐
   │ Profile │     │  Resume    │    │ Enhance  │
   │Management◄────► Builder ◄───────► AI Tool  │
   │         │     │            │    │          │
   └─────────┘     └────────────┘    └──────────┘
   (ProfileNew)    (ResumeBuilder)    (Enhance)
```

## Component Hierarchy

```
ProfileIndex (index.jsx)
├── State: activeView (profile|resume|enhance)
│
├─ View 1: ProfileNew (ProfileNew.jsx)
│  ├── Props: user, onLogout, onUpdateUser
│  │         onNavigateToResume, onNavigateToEnhance
│  ├── State: profileData, workExperiences, education,
│  │          certificates, projects, achievements, etc.
│  └── UI Sections:
│      ├── Profile Header (avatar, banner)
│      ├── Work Experience (CRUD)
│      ├── Education Display
│      ├── Responsibilities Management
│      ├── Certificates Management
│      ├── Projects Showcase
│      ├── Achievements Tracking
│      ├── Social Links
│      ├── Streaks & Rankings
│      ├── Attachments List
│      └── Navigation Buttons
│          ├── Create Resume Button
│          └── Generate Insights Button
│
├─ View 2: ResumeBuilder (ResumeBuilder.jsx)
│  ├── Props: user, onLogout, onBack
│  ├── State: template, resumeData, isSaving, isGeneratingPDF
│  └── UI Sections:
│      ├── Header (Save & Download buttons)
│      ├── Form Panel (Left)
│      │  ├── Personal Information
│      │  ├── Professional Summary
│      │  ├── Work Experience
│      │  ├── Education
│      │  ├── Skills (add/remove)
│      │  ├── Projects
│      │  └── Certifications
│      ├── Preview Panel (Right)
│      │  └── Live resume preview
│      └── Back Button
│
└─ View 3: Enhance (Enhance.jsx)
   ├── Props: user, onLogout, onBack
   ├── State: activeTab, input, suggestions, loading,
   │          selectedSuggestion, enhancementHistory, copied
   └── UI Sections:
      ├── Header with icon
      ├── Tabs (Resume|Profile|Cover Letter)
      ├── Input Section
      │  ├── Text input
      │  └── Quick suggestion buttons
      ├── Output Section
      │  ├── Suggestions list
      │  └── Detail view (original vs enhanced)
      ├── Enhancement History
      ├── Tips & Best Practices
      └── Back Button
```

## Data Flow Diagram

```
User Interface Layer
├── Sidebar Component
│   └── Profile Link → /interview/profile
│
Navigation Layer
├── React Router
│   └── Route /interview/profile → ProfileIndex
│
State Management Layer
├── ProfileIndex (activeView state)
│   ├── "profile" → Render ProfileNew
│   ├── "resume" → Render ResumeBuilder
│   └── "enhance" → Render Enhance
│
Component Layer
├── ProfileNew
│   ├── onNavigateToResume() → setActiveView("resume")
│   └── onNavigateToEnhance() → setActiveView("enhance")
│
├── ResumeBuilder
│   ├── Save Data → POST /api/resume/save/
│   └── onBack() → setActiveView("profile")
│
└── Enhance
    ├── Get Suggestions → POST /api/resume/enhance/
    └── onBack() → setActiveView("profile")
```

## Navigation Flow Diagram

```
START
  │
  ▼
User Clicks "Profile"
  │
  ▼
/interview/profile Route
  │
  ▼
ProfileIndex Loads
  │
  ▼
ProfileNew Displays (activeView = "profile")
  │
  ├─────────────────────┬────────────────────┐
  │                     │                    │
  ▼                     ▼                    ▼
User Browses        Create Resume        Generate Insights
Profile             Button Clicked        Button Clicked
  │                     │                    │
  │                     ▼                    ▼
  │                ResumeBuilder        Enhance
  │                (activeView =        (activeView =
  │                 "resume")           "enhance")
  │                     │                    │
  │            ┌────────┴────────┐           │
  │            │                 │           │
  │            ▼                 ▼           ▼
  │        Form Fill          Template   Get Suggestions
  │        Live Preview       Selection  Compare Text
  │        Save Resume        Save & DL  Copy & Rate
  │            │                 │           │
  │            ▼                 ▼           ▼
  │        Back Button         Back Button  Back Button
  │            │                 │           │
  └────────────┴─────────────────┴───────────┘
               │
               ▼
        ProfileNew Displays
               │
               ▼
             END
```

## API Integration Points

```
ResumeBuilder Component
├── User fills resume form
│
└── Click Save Button
    │
    └→ fetch("http://localhost:8000/api/resume/save/")
       ├── Method: POST
       ├── Headers:
       │  ├── Content-Type: application/json
       │  └── Authorization: Bearer {token}
       ├── Body:
       │  ├── resume_data: { ... }
       │  └── template: "classic|modern|professional"
       └── Response:
          └── { success: true/false }

Enhance Component
├── User enters text
│
└── Click Enhancement Button
    │
    └→ fetch("http://localhost:8000/api/resume/enhance/")
       ├── Method: POST
       ├── Headers:
       │  ├── Content-Type: application/json
       │  └── Authorization: Bearer {token}
       ├── Body:
       │  ├── text: "user input"
       │  ├── suggestion_type: string
       │  └── content_type: "resume|profile|cover-letter"
       └── Response:
          └── { enhanced_text: string }
```

## File Structure Diagram

```
skillhire-project/
│
├── src/
│   │
│   ├── App.jsx (Updated)
│   │   └── Routes: /student/profile, /interview/profile
│   │
│   ├── components/
│   │   └── Sidebar.jsx (Link to /interview/profile)
│   │
│   └── pages/
│       │
│       └── Profile/ (NEW FEATURE)
│           │
│           ├── Core Components
│           │   ├── index.jsx (NEW)
│           │   ├── ProfileNew.jsx (UPDATED)
│           │   ├── ResumeBuilder.jsx (NEW)
│           │   └── Enhance.jsx (NEW)
│           │
│           ├── Stylesheets
│           │   ├── ProfileNew.css
│           │   ├── ResumeBuilder.css
│           │   └── Enhance.css
│           │
│           ├── Documentation
│           │   ├── README.md
│           │   ├── NAVIGATION_GUIDE.md
│           │   ├── IMPLEMENTATION_SUMMARY.md
│           │   ├── INTEGRATION_CHECKLIST.md
│           │   └── PROJECT_COMPLETION_SUMMARY.md
│           │
│           └── Legacy Components
│               ├── Profile.jsx
│               ├── Profile.css
│               ├── MyProfile.jsx
│               └── MyProfile.css
```

## Responsive Design Breakpoints

```
Desktop View (>1200px)
┌─────────────────────────────────────────┐
│ Sidebar │ Header                        │
├─────────┼─────────────────────────────────
│         │ Two-Column Layout             │
│ Nav     │ ┌─────────────────┬─────────┐ │
│ Items   │ │   Form Panel    │ Preview │ │
│         │ │  (ResumeBuilder)│ (Right) │ │
│         │ └─────────────────┴─────────┘ │
└─────────┴────────────────────────────────┘

Tablet View (768px - 1200px)
┌──────────────────────────┐
│ Sidebar (Collapsed)      │
├──────────────────────────┤
│ Header                   │
├──────────────────────────┤
│ Single Column Profile    │
│ Stacked Layout           │
│ Section-by-Section       │
└──────────────────────────┘

Mobile View (<768px)
┌──────────────┐
│ Mobile Header│
├──────────────┤
│ Profile      │
│ Full Width   │
│ Scrollable   │
├──────────────┤
│ Bottom Nav   │
└──────────────┘
```

## State Transitions Diagram

```
ProfileIndex Component State Machine

Initial State: activeView = "profile"

Transitions:
┌──────────────┐
│   PROFILE    │◄─────┐
│   STATE      │      │
└──────────────┘      │
     │  │             │
     │  └─ Back ──────┘
     │
     ├─► onNavigateToResume()
     │   └─► setActiveView("resume")
     │
     └─► onNavigateToEnhance()
         └─► setActiveView("enhance")


├──────────────┐
│   RESUME     │
│   STATE      │
└──────────────┘
     │
     └─► onBack()
         └─► setActiveView("profile")
         └─► Return to ProfileNew


├──────────────┐
│  ENHANCE     │
│  STATE       │
└──────────────┘
     │
     └─► onBack()
         └─► setActiveView("profile")
         └─► Return to ProfileNew
```

## Performance Optimization Diagram

```
Component Rendering Strategy

ProfileIndex
├── useEffect: Run once on mount
│   └── Initialize state
│
├── Conditional Rendering
│   ├── IF activeView === "profile" → Render ProfileNew
│   ├── IF activeView === "resume" → Render ResumeBuilder
│   └── IF activeView === "enhance" → Render Enhance
│
└── Cleanup
    └── Remove components not in view
    └── Free up memory


ProfileNew
├── State Updates
│   └── Only re-render when state changes
│
├── Image Lazy Loading
│   └── Load avatars on demand
│
└── Form Optimization
    └── Debounce input handlers


ResumeBuilder
├── Preview Panel
│   └── Memoize to prevent re-renders
│
├── Form Validation
│   └── Debounce to reduce checks
│
└── PDF Generation
    └── Async operation with feedback


Enhance
├── Suggestion Loading
│   └── Show spinner during fetch
│
├── History Tracking
│   └── Store in memory (session only)
│
└── Copy Functionality
    └── Clipboard API with feedback
```

---

## Summary

This architecture provides:
- ✅ **Clean Navigation**: Single point of control (ProfileIndex)
- ✅ **Component Isolation**: Each view independent but connected
- ✅ **Data Flow**: Clear props and state management
- ✅ **API Integration**: Well-defined endpoints
- ✅ **Responsive Design**: Works on all devices
- ✅ **Performance**: Optimized rendering
- ✅ **Scalability**: Easy to add new features
- ✅ **Maintainability**: Clear structure and documentation

The system is production-ready and fully integrated with the main application!
