# Profile Navigation - Complete Integration Guide

## Navigation Flow

### When User Clicks "Profile" in Sidebar

```
Sidebar (Profile Link)
  ↓ (click event)
NavLink to="/interview/profile"
  ↓ (route match)
App.jsx - Route /interview/profile
  ↓ (renders component)
ProfileIndex (index.jsx)
  ├→ Displays ProfileNew (Profile Management View)
  ├→ Creates Resume Button → ResumeBuilder View
  └→ Generate Insights Button → Enhance View
```

## Current Setup

### ✅ Routing Configuration (App.jsx)
- **Import**: `import ProfileIndex from './pages/Profile';`
- **Route**: `/student/profile` → ProfileIndex
- **Route**: `/interview/profile` → ProfileIndex (primary route)
- **Route**: `/recruiter/profile` → ProfileNew (separate recruiter profile)
- **Authentication**: Protected route (redirect if not logged in)
- **Props**: user, onLogout, onUpdateUser

### ✅ Sidebar Navigation (Sidebar.jsx)
- **Profile Link**: `<SidebarItem to={profileRoute} />`
- **Profile Route**: `/interview/profile` for students, `/recruiter/profile` for recruiters
- **Icon**: `<User />` from lucide-react
- **Label**: "Profile"
- **Navigation**: Active state when on profile page

### ✅ Component Structure (pages/Profile/)
```
pages/Profile/
├── index.jsx               # Navigation hub (NEW)
├── ProfileNew.jsx          # Main profile component (UPDATED)
├── ResumeBuilder.jsx       # Resume builder (NEW)
├── Enhance.jsx             # AI enhancement (NEW)
├── ProfileNew.css          # Profile styling
├── ResumeBuilder.css       # Resume builder styling
├── Enhance.css             # Enhancement styling
├── README.md               # Documentation
└── IMPLEMENTATION_SUMMARY.md
```

## Profile Views Hierarchy

### 1. Profile View (ProfileNew.jsx)
- User profile header with avatar
- Work experience management
- Education details
- Certificates and credentials
- Projects showcase
- Achievements tracking
- Social links
- Rankings and streaks
- 📌 **Create Resume Button** → Navigates to ResumeBuilder
- 📌 **Generate Insights Button** → Navigates to Enhance

### 2. Resume Builder View (ResumeBuilder.jsx)
- Template selection (Classic, Modern, Professional)
- Dynamic form sections
- Live preview panel
- Save resume to backend
- PDF download
- 📌 **Back to Profile Button** → Returns to ProfileNew

### 3. AI Enhancement View (Enhance.jsx)
- Resume enhancement
- Profile enhancement
- Cover letter enhancement
- AI suggestions comparison
- Copy and rating functionality
- 📌 **Back to Profile Button** → Returns to ProfileNew

## Data Flow

### Navigation Between Views
```jsx
// ProfileIndex manages state
const [activeView, setActiveView] = useState("profile");

// When user clicks buttons in ProfileNew
onNavigateToResume() → setActiveView("resume")
onNavigateToEnhance() → setActiveView("enhance")

// When user clicks back button
onBack() → setActiveView("profile")
```

### User Props
```jsx
ProfileIndex
├── user: { username, email, role, ... }
├── onLogout: function
├── onUpdateUser: function
└── Passes to all child components
```

## API Integration Points

### Resume Save API
**Endpoint**: `POST /api/resume/save/`
**Called from**: ResumeBuilder.jsx
**Authentication**: Bearer token from localStorage
**Payload**: `{ resume_data: JSON, template: string }`

### Enhancement Suggestions API
**Endpoint**: `POST /api/resume/enhance/`
**Called from**: Enhance.jsx
**Authentication**: Bearer token from localStorage
**Payload**: `{ text: string, suggestion_type: string, content_type: string }`

## Usage Step-by-Step

1. **User logs in** → Stored in localStorage
2. **User clicks "Profile"** in sidebar → Routes to `/interview/profile`
3. **ProfileIndex component loads** → Displays ProfileNew by default
4. **User can**:
   - Edit profile information
   - Manage work experience
   - View education details
   - Manage certificates and projects
   - Track achievements
   - View social links and rankings
   - **Click "Create Resume"** → Switches to ResumeBuilder
   - **Click "Generate Insights"** → Switches to Enhance
5. **In ResumeBuilder**:
   - Select template
   - Fill form sections
   - View live preview
   - Save to backend
   - Download PDF
   - Click "Back to Profile" → Returns to ProfileNew
6. **In Enhance**:
   - Select enhancement type
   - Enter text
   - Get AI suggestions
   - Compare original vs enhanced
   - Copy suggestions
   - Click "Back to Profile" → Returns to ProfileNew

## Responsive Design

### Desktop (>1200px)
- Full width layouts
- Side-by-side panels (Resume builder)
- Expanded sidebar
- All features visible

### Tablet (768px - 1200px)
- Single column layouts
- Stacked components
- Collapsible sections
- Touch-friendly buttons

### Mobile (<768px)
- Full screen components
- Bottom navigation
- Collapsed sidebars
- Simplified forms

## Security Features

✅ **Authentication**
- Bearer token required for API calls
- User role validation
- Protected routes with redirect

✅ **Data Protection**
- Form validation before submission
- Sanitized content display
- Secure API endpoints

## Verification Checklist

- [x] Sidebar routes to `/interview/profile`
- [x] App.jsx has route configured
- [x] ProfileIndex imported in App.jsx
- [x] ProfileIndex manages three views
- [x] Navigation buttons work in ProfileNew
- [x] Back buttons work in ResumeBuilder and Enhance
- [x] All CSS files included
- [x] API endpoints configured
- [x] Authentication handling implemented
- [x] Props passed correctly
- [x] Responsive design applied

## Testing the Integration

### Test 1: Navigate to Profile
1. Click "Profile" in sidebar
2. Verify page loads ProfileNew component
3. Check user profile information displays

### Test 2: Create Resume
1. Click "Create Resume" button
2. Verify ResumeBuilder component loads
3. Select template
4. Fill form fields
5. Verify live preview updates
6. Click "Back to Profile"
7. Verify returns to ProfileNew

### Test 3: AI Enhancement
1. Click "Generate Insights" button
2. Verify Enhance component loads
3. Enter text
4. Click enhancement button
5. Verify suggestions appear
6. Test copy and rating
7. Click "Back to Profile"
8. Verify returns to ProfileNew

### Test 4: Responsive Design
1. Test on desktop (>1200px) - should show all features
2. Test on tablet (768-1200px) - should adjust layout
3. Test on mobile (<768px) - should show mobile optimized view

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Profile link not working | Check App.jsx route exists, verify ProfileIndex path |
| Views not switching | Verify index.jsx activeView state and navigation functions |
| Styling not applying | Check CSS files are in same folder, verify import paths |
| API calls failing | Check backend running, verify token in localStorage, check CORS |
| Resume not saving | Check /api/resume/save/ endpoint, verify auth token |
| Enhancements not loading | Check /api/resume/enhance/ endpoint, verify request format |

## Summary

When a user clicks **"Profile"** in the sidebar:
1. ✅ Routes to `/interview/profile`
2. ✅ Loads ProfileIndex component
3. ✅ Displays complete profile with all sections
4. ✅ Can navigate to ResumeBuilder
5. ✅ Can navigate to Enhance
6. ✅ Can return from any view back to profile
7. ✅ All styling and functionality working
8. ✅ API integrations ready
9. ✅ Authentication secured
10. ✅ Responsive on all devices

**Status**: ✅ **FULLY INTEGRATED AND READY TO USE**
