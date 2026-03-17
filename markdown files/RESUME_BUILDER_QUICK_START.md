# Resume Builder Quick Start Guide

## 🚀 Test Resume Builder NOW (5 Minutes)

---

## Step 1: Start Frontend ✅

```bash
cd d:/Interview/frontend/skillhire-project
npm run dev
```

**Expected Output**:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5175/
➜  Network: use --host to expose
```

---

## Step 2: Open Profile Page ✅

**Visit**: `http://localhost:5175/student/profile`

You should see:
- ✅ Complete profile with sections
- ✅ Right sidebar with "Create Resume" button
- ✅ All profile data (work, education, projects, etc.)

---

## Step 3: Open Resume Builder ✅

**Click**: "Create Resume" button (with Download icon)

**What Happens**:
1. Modal appears with blur backdrop
2. You see 4 template cards
3. Left sidebar shows forms
4. Right panel shows live preview

---

## Step 4: Test Template Selection ✅

**Click each template card**:
- ✅ Classic Professional
- ✅ Modern Minimal
- ✅ Creative Bold
- ✅ Executive Elite

**What to Check**:
- Selected card shows purple border ✓
- Preview changes instantly ✓
- Template name badge updates ✓
- Resume styling changes ✓

---

## Step 5: Edit Personal Info ✅

**Type in the fields**:
```
Full Name:  [Your name]
Email:      [Your email]
Phone:      [Your phone]
Location:   [Your location]
```

**What to Check**:
- Preview header updates in real-time ✓
- Contact info displays with icons ✓
- Text appears instantly ✓

---

## Step 6: Write Summary ✅

**Type in Professional Summary textarea**:
```
Experienced software developer with 3+ years in full-stack 
development. Skilled in React, Node.js, Python, and cloud 
technologies. Passionate about building scalable applications.
```

**What to Check**:
- Summary section appears in preview ✓
- Text wraps properly ✓
- Formatting looks professional ✓

---

## Step 7: Check Profile Data Integration ✅

**Scroll down the preview** to see:

1. **Work Experience** ✓
   - Company name
   - Position
   - Duration
   - Description

2. **Education** ✓
   - School name
   - Degree and field
   - Years
   - Grade/CGPA

3. **Skills** ✓
   - Skill tags in grid
   - Multiple columns

4. **Projects** ✓
   - Project titles
   - Descriptions
   - Technologies

5. **Certifications** ✓
   - Certificate titles
   - Issuers

6. **Achievements** ✓
   - Achievement titles
   - Descriptions
   - Bullet points

---

## Step 8: Test Responsive Design ✅

**Resize Browser Window**:

1. **1920px (Desktop)**: ✓
   - Sidebar 400px + Preview full width
   - 2-column template grid

2. **1024px (Tablet)**: ✓
   - Stacked layout
   - Sidebar on top
   - Preview below

3. **768px (Mobile)**: ✓
   - Single column templates
   - Smaller fonts
   - Touch-friendly buttons

---

## Step 9: Test Action Buttons ✅

### Preview Button
**Click**: "Preview Resume"
- Scrolls to preview section ✓

### Save Button (Backend Required)
**Click**: "Save Resume"
- Shows alert if backend not ready
- Or saves successfully if backend implemented ✓

### Download PDF Button (Backend Required)
**Click**: "Download PDF"
- Shows alert if backend not ready
- Or generates and downloads PDF ✓

---

## Visual Checklist ✅

### Modal Appearance
- ✅ Blur backdrop behind modal
- ✅ Modal centered on screen
- ✅ Purple gradient header
- ✅ Close button (×) in top-right
- ✅ Smooth animations

### Template Cards
- ✅ 2×2 grid layout
- ✅ Icon (FileText) in gradient box
- ✅ Template name and description
- ✅ Hover effect (lift up)
- ✅ Active state (purple border + gradient)

### Form Inputs
- ✅ Label above each field
- ✅ White background
- ✅ Purple border on focus
- ✅ Placeholder text
- ✅ Smooth transitions

### Live Preview
- ✅ A4 paper dimensions
- ✅ White background
- ✅ Box shadow
- ✅ Scrollable container
- ✅ Template name badge

### Resume Content
- ✅ Name in large bold font
- ✅ Contact info with icons
- ✅ Section titles with bottom border
- ✅ Work experience entries
- ✅ Education details
- ✅ Skills in grid layout
- ✅ Projects with technologies
- ✅ Certificates list
- ✅ Achievements with bullets

---

## Template Comparison

### Classic Professional
- **Font**: Georgia (serif)
- **Color**: Traditional black
- **Style**: Simple borders
- **Header**: Centered
- **Best For**: Corporate jobs

### Modern Minimal
- **Font**: Inter (sans-serif)
- **Color**: Purple gradients
- **Style**: Clean sections
- **Header**: Centered
- **Best For**: Tech companies

### Creative Bold
- **Font**: Inter (sans-serif)
- **Color**: Purple header background
- **Style**: White text on purple
- **Header**: Centered
- **Best For**: Creative roles

### Executive Elite
- **Font**: Inter (sans-serif)
- **Color**: Black accents
- **Style**: Left-aligned header
- **Header**: Left-aligned
- **Best For**: Senior positions

---

## Keyboard Shortcuts

- **Esc**: Close modal
- **Tab**: Navigate fields
- **Enter**: Submit form (in inputs)
- **Shift+Tab**: Navigate backwards

---

## Browser Console Checks

Open Developer Tools (F12) and check:

### No Errors ✓
```
Console should be clean - no red errors
```

### State Updates ✓
```javascript
// You can type in console:
localStorage.getItem('user') // Check token exists
```

---

## Expected Behavior

### ✅ WORKING (Without Backend)
- Modal opens/closes smoothly
- Template selection works
- Form inputs update preview
- Live preview updates instantly
- Profile data populates sections
- Template switching changes styles
- Responsive design works
- All CSS animations smooth

### 🔧 REQUIRES BACKEND
- Save Resume button (shows alert)
- Download PDF button (shows alert)
- Auto-populate button (shows alert)
- Load saved resumes
- Resume list view

---

## Common Issues & Solutions

### Issue: Modal doesn't open
**Check**:
```javascript
// In Browser Console:
document.querySelector('.btn-create-resume')
// Should exist
```

**Solution**: Refresh page (Ctrl+Shift+R)

---

### Issue: Preview not updating
**Check**:
```javascript
// In Browser Console:
document.querySelector('.resume-preview-page')
// Should exist
```

**Solution**: Click a template card first

---

### Issue: Styles look wrong
**Check**: 
- Clear browser cache
- Hard refresh (Ctrl+Shift+R)
- Check ProfileNew.css loaded

**Solution**: 
```bash
# Restart dev server
npm run dev
```

---

### Issue: Profile data not showing
**Check**:
- Are there work experiences in profile?
- Is education filled in?
- Are projects added?

**Solution**: Add profile data first, then open resume builder

---

## Success Criteria

You've successfully tested the Resume Builder if:

- ✅ Modal opens when button clicked
- ✅ All 4 templates are visible
- ✅ Template switching works
- ✅ Form inputs update preview
- ✅ Summary shows in preview
- ✅ Work experiences display
- ✅ Education displays
- ✅ Skills display in grid
- ✅ Projects display
- ✅ Certificates display
- ✅ Achievements display
- ✅ Responsive design works
- ✅ No console errors
- ✅ Smooth animations

---

## Visual Examples

### Expected Modal Layout
```
┌────────────────────────────────────────────────────┐
│  🟣 Create Professional Resume              ×      │
├────────────────────────────────────────────────────┤
│                                                    │
│  ┌─────────────┬──────────────────────────────┐  │
│  │  Sidebar    │    Live Preview               │  │
│  │  (400px)    │    (A4 Page)                 │  │
│  │             │                               │  │
│  │ [Template]  │  ┌──────────────────────┐    │  │
│  │ [Classic]   │  │  John Doe            │    │  │
│  │ [Modern]    │  │  john@example.com    │    │  │
│  │ [Creative]  │  │  +1234567890         │    │  │
│  │ [Executive] │  │─────────────────────│    │  │
│  │             │  │  Professional Summary│    │  │
│  │ [Form]      │  │  ...                 │    │  │
│  │ Full Name   │  │─────────────────────│    │  │
│  │ Email       │  │  Work Experience     │    │  │
│  │ Phone       │  │  • Company A         │    │  │
│  │ Location    │  │  • Company B         │    │  │
│  │             │  │─────────────────────│    │  │
│  │ [Summary]   │  │  Education           │    │  │
│  │ ...         │  │  • University        │    │  │
│  │             │  │─────────────────────│    │  │
│  │ [Buttons]   │  │  Skills              │    │  │
│  │ Preview     │  │  [React] [Node.js]   │    │  │
│  │ Download    │  │  [Python] [CSS]      │    │  │
│  │ Save        │  │                      │    │  │
│  └─────────────┴──────────────────────────────┘  │
└────────────────────────────────────────────────────┘
```

### Template Card Layout
```
┌──────────────────┬──────────────────┐
│  📄 Classic      │  📄 Modern       │
│  Traditional     │  Clean design    │
│  [Selected] ✓    │  [Click to use]  │
├──────────────────┼──────────────────┤
│  📄 Creative     │  📄 Executive    │
│  Eye-catching    │  Sophisticated   │
│  [Click to use]  │  [Click to use]  │
└──────────────────┴──────────────────┘
```

---

## Mobile Testing (Optional)

### Chrome DevTools Device Emulation

1. Press **F12** (Open DevTools)
2. Press **Ctrl+Shift+M** (Toggle Device Toolbar)
3. Select device:
   - iPhone 12 Pro (390×844)
   - iPad Pro (1024×1366)
   - Desktop (1920×1080)

### What to Check
- ✅ Modal fits screen
- ✅ Templates stack vertically
- ✅ Buttons are touch-friendly
- ✅ Text is readable
- ✅ No horizontal scroll

---

## Performance Testing

### Modal Open Speed
**Expected**: < 200ms
**Test**: Click "Create Resume" and count

### Template Switch Speed
**Expected**: Instant (< 100ms)
**Test**: Click different templates rapidly

### Input Lag
**Expected**: None (instant preview update)
**Test**: Type quickly in any input

---

## Next Steps

### ✅ Frontend Works Perfectly
Now implement backend:
1. Follow `RESUME_BUILDER_BACKEND_API.md`
2. Install dependencies (reportlab)
3. Create models and run migrations
4. Create API views
5. Test endpoints
6. Come back and test Save/Download

### 📝 Report Issues
If something doesn't work:
1. Check console for errors
2. Verify all files saved
3. Restart dev server
4. Clear browser cache
5. Review error messages

---

## Verification Checklist

Before marking as complete, verify:

- ✅ Modal opens smoothly
- ✅ 4 templates visible and selectable
- ✅ Active template highlighted
- ✅ Form inputs work
- ✅ Preview updates in real-time
- ✅ All profile sections show
- ✅ Responsive on all screen sizes
- ✅ No console errors
- ✅ Close/Escape works
- ✅ Smooth animations
- ✅ Professional appearance
- ✅ Matches localhost:3000 design

---

## Status: 🟢 READY TO TEST

**Estimated Test Time**: 5-10 minutes  
**Prerequisites**: None (works standalone)  
**Backend Required**: No (for UI testing)  

---

**Start Testing Now!** 🚀

```bash
cd d:/Interview/frontend/skillhire-project
npm run dev
# Open http://localhost:5175/student/profile
# Click "Create Resume"
# Enjoy! ✨
```
