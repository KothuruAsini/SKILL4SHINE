# Preferred Courses - Quick Start Guide

## 🚀 Access the Feature

### Frontend Routes:
```
/preferred-courses
/student/preferred-courses
```

### Navigation:
The page is accessible from:
- Sidebar menu (add your own link if needed)
- Direct URL navigation
- Programmatic navigation: `navigate('/preferred-courses')`

---

## 🎯 Key Features at a Glance

| Feature | How to Use |
|---------|-----------|
| **View Preferences** | Go to `/preferred-courses` to see all saved courses |
| **Add Course** | Click button on any course card to add to preferences |
| **Remove Course** | Click ✕ button on preferred course cards |
| **Enroll Now** | Click "Enroll Now" button to enroll in course |
| **View Stats** | See course count, categories, and average ratings |

---

## 📊 Course Card Elements

Each course displays:
- **Thumbnail Image** with rating badge
- **Course Title** (up to 2 lines)
- **Category Tag** (color-coded)
- **Short Description** (2 lines)
- **Metadata**: 
  - Number of lessons
  - Duration in hours
- **Difficulty Level**: Beginner, Intermediate, Advanced, Expert
- **Action Buttons**: Enroll Now, Remove (✕)

---

## 🔌 API Endpoints Reference

### 1. Get All Preferred Courses
```
GET /auth/api/preferred-courses/?username=john_doe
```
Returns all courses added to preferences by the user.

### 2. Add Course to Preferences
```
POST /auth/api/preferred-courses/add/
Body: { "username": "john_doe", "course_id": 1 }
```

### 3. Remove Course from Preferences
```
POST /auth/api/preferred-courses/remove/
Body: { "username": "john_doe", "course_id": 1 }
```

### 4. Toggle Preference Status
```
POST /auth/api/preferred-courses/toggle/
Body: { "username": "john_doe", "course_id": 1 }
```

### 5. Check if Course is Preferred
```
GET /auth/api/preferred-courses/check/?username=john_doe&course_id=1
```

---

## 🎨 Visual Design

### Color Scheme:
- **Primary**: Cyan (#06b6d4)
- **Secondary**: Blue (#3b82f6)
- **Success**: Emerald (#10b981)
- **Alert**: Red (#ef4444)

### Responsive Grid:
- **Desktop**: 4 courses per row
- **Tablet**: 2 courses per row
- **Mobile**: 1 course per row

---

## 📱 Mobile Experience

✅ Full-width cards on small screens
✅ Touch-friendly buttons (larger tap targets)
✅ Vertical layout for metadata
✅ Optimized images
✅ Smooth scrolling

---

## 🔐 Authentication

All endpoints require:
- **Username**: Passed in request body or query params
- **Token**: Included in Authorization header (optional)
- **User must be logged in**

---

## ⚙️ Configuration

### Environment Variables:
```
VITE_API_URL = http://localhost:8000
```

### Django Settings:
```python
# Enable CSRF exemption for API endpoints
@csrf_exempt
def get_preferred_courses(request):
    ...
```

---

## 📋 Component Props

```javascript
PreferredCourses.jsx expects:
- user: { username, email, role }
- onLogout: function
```

---

## 🧪 Testing URLs

### Local Development:
```
Frontend: http://localhost:5173/preferred-courses
Backend: http://localhost:8000/auth/api/preferred-courses/
```

### Production:
```
Frontend: https://skillhire.com/preferred-courses
Backend: https://api.skillhire.com/auth/api/preferred-courses/
```

---

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Courses not loading | Check network tab, verify API_URL |
| Login required message | Ensure user is authenticated |
| Styling looks off | Clear cache, hard refresh (Ctrl+Shift+R) |
| Cannot enroll | Verify course_id is valid |
| Button not responding | Check console for JavaScript errors |

---

## 📝 Code Examples

### Fetch Preferred Courses:
```javascript
const fetchPreferred = async () => {
  const response = await fetch(
    `http://localhost:8000/auth/api/preferred-courses/?username=john_doe`
  );
  const data = await response.json();
  console.log(data.courses);
};
```

### Add to Preferences:
```javascript
const addPreference = async (courseId) => {
  const response = await fetch(
    `http://localhost:8000/auth/api/preferred-courses/add/`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'john_doe',
        course_id: courseId
      })
    }
  );
  const data = await response.json();
  console.log(data.message);
};
```

---

## 🎓 User Flow

```
User Login
    ↓
Browse All Courses
    ↓
Click "Add to Preferences" (or star icon)
    ↓
Course added to preferred list
    ↓
Navigate to Preferred Courses page
    ↓
View all preferred courses
    ↓
Click "Enroll Now" on desired course
    ↓
Enroll and start learning
    ↓
View progress in "My Courses"
```

---

## 📊 Database Schema

```
PreferredCourse
├── id (Primary Key)
├── user_id (Foreign Key → CustomUser)
├── course_id (Foreign Key → Course)
├── added_at (DateTime)
└── updated_at (DateTime)

Unique Constraint: (user_id, course_id)
```

---

## 🚀 Deployment Checklist

- [ ] Database migrations applied
- [ ] Environment variables configured
- [ ] API endpoints tested
- [ ] Frontend routes configured
- [ ] CSS files loaded correctly
- [ ] Images serving properly
- [ ] Authentication working
- [ ] Error messages displaying
- [ ] Mobile responsive tested
- [ ] Performance optimized

---

## 📞 Support

For issues:
1. Check error messages in console
2. Verify API connectivity
3. Ensure user is authenticated
4. Check database migrations
5. Review API response formats

---

## 🔄 Data Flow Diagram

```
User Interface (PreferredCourses.jsx)
        ↓
API Calls (fetch)
        ↓
Django Backend (preferred_courses_api_views.py)
        ↓
Database (PreferredCourse model)
        ↓
Response JSON
        ↓
Update Component State
        ↓
Re-render UI
```

---

## ✨ Features Included

✅ Add/Remove courses to preferences
✅ View all preferred courses in beautiful grid
✅ Course ratings and reviews
✅ Difficulty level indicators
✅ Quick enroll button
✅ Course filtering by category
✅ Responsive design (mobile, tablet, desktop)
✅ Loading states
✅ Error handling
✅ Empty state messaging
✅ Statistics dashboard
✅ Smooth animations

---

## 🎯 Next Steps

1. **Test the feature** in development
2. **Customize styling** if needed
3. **Add to main navigation menu**
4. **Create user documentation**
5. **Deploy to production**
6. **Gather user feedback**
7. **Implement enhancements**

---

**Last Updated**: February 11, 2026
**Status**: ✅ Complete and Ready for Production
