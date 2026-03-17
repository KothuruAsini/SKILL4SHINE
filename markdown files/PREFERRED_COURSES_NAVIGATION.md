# Preferred Courses - Navigation Integration Guide

## Adding to Sidebar Menu

To add the Preferred Courses link to your sidebar navigation, update the Sidebar component:

### Step 1: Add to Sidebar Navigation Links

**File**: `src/components/Sidebar.jsx` (or wherever your navigation is)

Add this menu item in the appropriate section:

```jsx
<NavLink 
  to="/student/preferred-courses" 
  className="sidebar-link"
  title="View your course preferences and wishlist"
>
  <svg className="sidebar-icon" /* your icon SVG */>
    {/* Heart or Star icon */}
  </svg>
  <span>Preferred Courses</span>
</NavLink>
```

### Step 2: Icon Options

Choose one of these icons:

#### Option 1: Heart Icon (for saved/favorites)
```jsx
<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
  />
</svg>
```

#### Option 2: Star Icon (for favorites)
```jsx
<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
</svg>
```

#### Option 3: Bookmark Icon
```jsx
<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
    d="M5 5a2 2 0 012-2h6a2 2 0 012 2v16l-7-3.5L5 21V5z" 
  />
</svg>
```

#### Option 4: Lightbulb Icon (for learning)
```jsx
<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5.36 6.364l-.707.707M9 12a3 3 0 11 6 0 3 3 0 01-6 0z" 
  />
</svg>
```

---

## Sidebar Structure Example

```jsx
// In your Sidebar.jsx

const Sidebar = ({ onLogout, user }) => {
  return (
    <aside className="sidebar">
      
      {/* Main Navigation Section */}
      <nav className="nav-main">
        
        {/* Dashboard */}
        <NavLink to="/student/dashboard" className="nav-item">
          <span>📊 Dashboard</span>
        </NavLink>

        {/* Learning Section */}
        <div className="nav-section">
          <h3 className="section-title">Learning</h3>
          
          <NavLink to="/student/courses" className="nav-item">
            <span>📚 All Courses</span>
          </NavLink>
          
          <NavLink to="/student/my-courses" className="nav-item">
            <span>✓ My Courses</span>
          </NavLink>
          
          {/* NEW: Preferred Courses */}
          <NavLink to="/student/preferred-courses" className="nav-item">
            <span>❤️ Preferred Courses</span>
          </NavLink>
        </div>

        {/* Interview Section */}
        <div className="nav-section">
          <h3 className="section-title">Interview Prep</h3>
          
          <NavLink to="/student/mock-interview" className="nav-item">
            <span>🎤 Mock Interview</span>
          </NavLink>
          
          {/* More items... */}
        </div>

        {/* More sections... */}
      </nav>
    </aside>
  );
};
```

---

## CSS Styling for Navigation Link

Add these styles to your Sidebar CSS:

```css
/* Active link styling */
.nav-item.active {
  background-color: #06b6d4;
  color: white;
  border-left: 4px solid #0891b2;
}

.nav-item:hover:not(.active) {
  background-color: #f3f4f6;
  color: #06b6d4;
}

/* Heart/Star icon color */
.nav-item.active svg {
  color: white;
}

.nav-item:hover:not(.active) svg {
  color: #06b6d4;
}
```

---

## Mobile Menu Integration

For mobile/responsive sidebar:

```jsx
const Sidebar = ({ onLogout, user, isMobileOpen, setMobileOpen }) => {
  return (
    <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
      {/* Mobile Header */}
      <div className="sidebar-mobile-header">
        <h2>SkillHire</h2>
        <button onClick={() => setMobileOpen(false)}>✕</button>
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {/* ... navigation items ... */}
        
        <NavLink 
          to="/student/preferred-courses" 
          className="nav-item"
          onClick={() => setMobileOpen(false)}
        >
          <span>❤️ Preferred</span>
        </NavLink>
      </nav>
    </aside>
  );
};
```

---

## Breadcrumb Integration

Add breadcrumb navigation for better UX:

```jsx
// In PreferredCourses.jsx or your layout
<div className="breadcrumb">
  <NavLink to="/student/dashboard">Dashboard</NavLink>
  <span>/</span>
  <NavLink to="/student/courses">Courses</NavLink>
  <span>/</span>
  <span className="current">Preferred Courses</span>
</div>
```

---

## Quick Access Button (Floating)

For quick access, add a floating button in your main layout:

```jsx
<div className="quick-access-menu">
  <NavLink to="/student/preferred-courses" 
    className="quick-btn" 
    title="Preferred Courses"
  >
    ❤️
  </NavLink>
</div>

<style>
  .quick-access-menu {
    position: fixed;
    bottom: 30px;
    right: 30px;
    display: flex;
    gap: 10px;
    z-index: 50;
  }

  .quick-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #06b6d4, #0891b2);
    color: white;
    border-radius: 50%;
    font-size: 24px;
    box-shadow: 0 8px 24px rgba(6, 182, 212, 0.3);
    transition: all 0.3s ease;
  }

  .quick-btn:hover {
    transform: scale(1.1);
    box-shadow: 0 12px 32px rgba(6, 182, 212, 0.4);
  }
</style>
```

---

## Dropdown Menu Integration

If using a dropdown menu structure:

```jsx
<div className="nav-dropdown">
  <button className="dropdown-toggle">
    📚 Learning
    <svg className="dropdown-icon" /* arrow icon */></svg>
  </button>
  
  <div className="dropdown-menu">
    <NavLink to="/student/courses">All Courses</NavLink>
    <NavLink to="/student/my-courses">My Courses</NavLink>
    <NavLink to="/student/preferred-courses">Preferred Courses</NavLink>
  </div>
</div>
```

---

## Badge/Notification Count

Show count of preferred courses:

```jsx
<NavLink to="/student/preferred-courses" className="nav-item">
  <span>Preferred Courses</span>
  <span className="badge">{preferredCount}</span>
</NavLink>

<style>
  .badge {
    background-color: #ef4444;
    color: white;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: bold;
    margin-left: auto;
  }
</style>
```

---

## Complete Sidebar Example

Here's a complete updated sidebar section:

```jsx
// src/components/Sidebar.jsx (updated)

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const [expandedSection, setExpandedSection] = React.useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <aside className="sidebar">
      
      <div className="sidebar-header">
        <h2>SkillHire</h2>
      </div>

      <nav className="sidebar-nav">
        
        {/* Dashboard */}
        <NavLink 
          to="/student/dashboard" 
          className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
        >
          📊 Dashboard
        </NavLink>

        {/* Learning Courses Section */}
        <div 
          className="nav-section"
          onMouseEnter={() => toggleSection('learning')}
          onMouseLeave={() => toggleSection(null)}
        >
          <h3 className="section-title">Learning & Courses</h3>
          
          <NavLink 
            to="/student/courses" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            📚 All Courses
          </NavLink>
          
          <NavLink 
            to="/student/my-courses" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            ✓ My Courses
          </NavLink>
          
          {/* ⭐ NEW: Preferred Courses Link ⭐ */}
          <NavLink 
            to="/student/preferred-courses" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            title="View courses you've saved to your wishlist"
          >
            ❤️ Preferred Courses
          </NavLink>
        </div>

        {/* Interview Prep Section */}
        <div className="nav-section">
          <h3 className="section-title">Interview Preparation</h3>
          
          <NavLink 
            to="/student/mock-interview" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            🎤 Mock Interview
          </NavLink>
          
          {/* More interview items... */}
        </div>

        {/* Career Section */}
        <div className="nav-section">
          <h3 className="section-title">Career</h3>
          
          <NavLink 
            to="/student/jobs" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            💼 Job Board
          </NavLink>
          
          <NavLink 
            to="/student/resume" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            📄 Resume
          </NavLink>
        </div>

        {/* Account Section */}
        <div className="nav-section">
          <h3 className="section-title">Account</h3>
          
          <NavLink 
            to="/student/profile" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            👤 Profile
          </NavLink>
          
          <button 
            onClick={onLogout} 
            className="nav-item logout-btn"
          >
            🚪 Logout
          </button>
        </div>

      </nav>
    </aside>
  );
};

export default Sidebar;
```

---

## Testing Navigation Links

Test the navigation works:

```javascript
// Test in console
// Should navigate to preferred courses page
document.querySelector('a[href="/student/preferred-courses"]').click();

// Check if link is rendered
const preferredLink = document.querySelector('a[href="/student/preferred-courses"]');
console.log(preferredLink ? 'Link found ✓' : 'Link not found ✗');
```

---

## Best Practices

✅ **Place near "My Courses"** - Group similar course features
✅ **Use clear icon** - Heart or star for "preferred/saved"
✅ **Add hover tooltip** - Helps users understand the feature
✅ **Show badge count** - Displays number of preferred courses
✅ **Mobile responsive** - Icon-only on mobile if needed
✅ **Highlight when active** - Show which page user is on
✅ **Keyboard accessible** - Ensure keyboard navigation works

---

**Implementation Status**: ✅ Ready to Integrate
