# Preferred Courses Implementation - Complete Guide

## Overview
The Preferred Courses feature allows users to create a wishlist of courses they're interested in learning. This implementation includes a complete frontend component with beautiful UI, responsive design, and full backend integration with API endpoints.

---

## Frontend Implementation

### 1. **PreferredCourses Component** (`ResumeBuilder.jsx` location)
**Path**: `d:\Interview\frontend\skillhire-project\src\pages\PreferredCourses\PreferredCourses.jsx`

#### Features:
- Display all preferred courses in a responsive grid
- View course details: title, rating, category, difficulty, duration
- Enroll in courses directly from the preferred courses page
- Remove courses from preferences
- Filter and search functionality ready
- Loading states and error handling
- Empty state messaging with call-to-action
- Progress snapshot card showing statistics

#### Key Functions:
```javascript
// Load preferred courses on component mount
loadPreferredCourses() - Fetches user's preferred courses from backend

// Handle course enrollment
handleEnrollCourse(courseId) - Enrolls user in selected course

// Remove from preferences
handleRemovePreference(courseId) - Removes course from preferred list
```

### 2. **PreferredCourses CSS** 
**Path**: `d:\Interview\frontend\skillhire-project\src\pages\PreferredCourses\PreferredCourses.css`

#### Styling Features:
- Modern gradient backgrounds with cyan and blue theme
- Responsive grid layout (auto-fill with 280px minimum width)
- Smooth animations for card entrance
- Hover effects with transforms
- Mobile-friendly breakpoints (768px, 480px)
- Accessibility-compliant color contrasts
- Beautiful card designs with shadow effects

#### Color Scheme:
```css
Primary Accent: #06b6d4 (Cyan)
Secondary: #3b82f6 (Blue)
Success: #10b981 (Emerald)
Warning: #f59e0b (Amber)
Error: #ef4444 (Red)
```

### 3. **Routing Configuration**
**Path**: `d:\Interview\frontend\skillhire-project\src\App.jsx`

Routes added:
```javascript
/student/preferred-courses   // Primary route
/preferred-courses           // Alternative route
```

Both routes redirect to `PreferredCourses` component with proper authentication checks.

---

## Backend Implementation

### 1. **Database Model**
**Path**: `d:\Interview\backend\django-auth-project-main\auth_app\models.py`

```python
class PreferredCourse(models.Model):
    """Track user's preferred/wishlist courses"""
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, 
                            related_name='preferred_courses')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, 
                              related_name='preferred_by_users')
    added_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['user', 'course']
        ordering = ['-added_at']
```

**Migration**: `auth_app/migrations/0015_preferredcourse.py`

### 2. **API Views**
**Path**: `d:\Interview\backend\django-auth-project-main\auth_app\preferred_courses_api_views.py`

#### Endpoints:

##### a) Get Preferred Courses
```
GET /auth/api/preferred-courses/?username={username}

Response:
{
  "success": true,
  "courses": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Modern Full-Stack Web Development",
      "domain": "Web",
      "category": "Web",
      "difficulty": "beginner",
      "description": "Learn full-stack development...",
      "thumbnail": "image_url",
      "duration_hours": 24,
      "lessons": 48,
      "duration": "24h",
      "rating": 4.8,
      "tags": ["web", "react", "node"],
      "added_at": "2024-02-11T10:30:00Z",
      "updated_at": "2024-02-11T10:30:00Z"
    }
  ],
  "total": 1
}
```

##### b) Add Preferred Course
```
POST /auth/api/preferred-courses/add/

Request:
{
  "username": "john_doe",
  "course_id": 1
}

Response:
{
  "success": true,
  "message": "Course added to preferences",
  "preferredId": 15,
  "courseId": 1,
  "new": true
}
```

##### c) Remove Preferred Course
```
POST /auth/api/preferred-courses/remove/

Request:
{
  "username": "john_doe",
  "course_id": 1
}

Response:
{
  "success": true,
  "message": "Course removed from preferences",
  "courseId": 1,
  "deleted": true
}
```

##### d) Toggle Preferred Course
```
POST /auth/api/preferred-courses/toggle/

Request:
{
  "username": "john_doe",
  "course_id": 1
}

Response (if added):
{
  "success": true,
  "message": "Course added to preferences",
  "isPreferred": true,
  "courseId": 1
}

Response (if removed):
{
  "success": true,
  "message": "Course removed from preferences",
  "isPreferred": false,
  "courseId": 1
}
```

##### e) Check Preferred Course Status
```
GET /auth/api/preferred-courses/check/?username={username}&course_id={courseId}

Response:
{
  "success": true,
  "isPreferred": true,
  "courseId": 1
}
```

### 3. **URL Configuration**
**Path**: `d:\Interview\backend\django-auth-project-main\auth_app\urls.py`

```python
# Preferred Courses API endpoints
path('api/preferred-courses/', get_preferred_courses, name='get_preferred_courses'),
path('api/preferred-courses/add/', add_preferred_course, name='add_preferred_course'),
path('api/preferred-courses/remove/', remove_preferred_course, name='remove_preferred_course'),
path('api/preferred-courses/toggle/', toggle_preferred_course, name='toggle_preferred_course'),
path('api/preferred-courses/check/', check_preferred_course, name='check_preferred_course'),
```

---

## How to Use

### For Users:
1. **Browse Courses**: Navigate to "All Courses" page
2. **Add to Preferences**: Click the heart/star icon or use the "Add to Preferred" button
3. **View Preferences**: Click "Preferred Courses" in the sidebar or main navigation
4. **Manage List**: 
   - Remove courses by clicking the ✕ button on course cards
   - Enroll in courses using the "Enroll Now" button
5. **Track Progress**: View statistics in the "Your Preferences" card

### For Developers:

#### Making API Calls from Frontend:
```javascript
// Fetch preferred courses
const response = await fetch(
  `${API_URL}/auth/api/preferred-courses/?username=${username}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    }
  }
);

// Add to preferences
const addResponse = await fetch(
  `${API_URL}/auth/api/preferred-courses/add/`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: username,
      course_id: courseId
    })
  }
);
```

#### Database Queries (Django):
```python
from auth_app.models import PreferredCourse, CustomUser

# Get all preferred courses for a user
user = CustomUser.objects.get(username='john_doe')
preferred = PreferredCourse.objects.filter(user=user).select_related('course')

# Check if course is preferred
is_preferred = PreferredCourse.objects.filter(
    user=user,
    course_id=1
).exists()

# Add to preferences
preferred, created = PreferredCourse.objects.get_or_create(
    user=user,
    course=course
)

# Remove from preferences
PreferredCourse.objects.filter(user=user, course_id=1).delete()
```

---

## Responsive Design

### Mobile Breakpoints:
- **Desktop** (> 768px): 3-4 courses per row
- **Tablet** (< 768px): 1-2 courses per row
- **Mobile** (< 480px): 1 course per row

### Features:
- Touch-friendly buttons
- Full-width cards on mobile
- Vertical statistics layout on small screens
- Optimized images and lazy loading ready

---

## Component State Management

```javascript
const [courses, setCourses] = useState([]);        // All preferred courses
const [loading, setLoading] = useState(true);      // Loading state
const [error, setError] = useState("");            // Error messages
const [notice, setNotice] = useState("");          // Info messages
const [selectedCourse, setSelectedCourse] = useState(null); // For modal
```

---

## Integration Checklist

✅ **Frontend**
- [x] PreferredCourses.jsx component created
- [x] PreferredCourses.css styling created
- [x] Routes added to App.jsx
- [x] Navigation integration ready
- [x] Error handling and loading states
- [x] Responsive design

✅ **Backend**
- [x] PreferredCourse model created
- [x] Database migrations applied
- [x] API endpoints implemented
- [x] URL patterns configured
- [x] Authentication checks in place
- [x] Error handling

---

## Error Handling

### Frontend Error States:
- User not authenticated → Redirect to login
- Network error → Display "Unable to connect" message
- Server error → Display user-friendly error message
- Empty preferences → Show call-to-action to browse courses

### Backend Error Responses:
```json
// Missing required parameter
{
  "error": "Username is required",
  "status": 400
}

// User not found
{
  "error": "User not found",
  "status": 404
}

// Course not found
{
  "error": "Course not found",
  "status": 404
}

// Server error
{
  "error": "Server error message",
  "status": 500
}
```

---

## Performance Optimizations

1. **Database Queries**:
   - Using `select_related()` for course data
   - `unique_together` constraint prevents duplicates
   - Indexed queries on user and course_id

2. **Frontend Optimization**:
   - Lazy loading images
   - Memoized selectors for computed values
   - CSS animations use GPU-accelerated properties

3. **Caching**:
   - User data cached in localStorage
   - Course data fetched on-demand
   - Token-based authentication

---

## Testing the Implementation

### Manual Testing:
1. **Add Course to Preferences**:
   - Navigate to All Courses
   - Click add button on a course
   - Verify course appears in Preferred Courses

2. **Remove Course**:
   - Go to Preferred Courses
   - Click ✕ button on a card
   - Verify course is removed

3. **Enroll in Course**:
   - From Preferred Courses page
   - Click "Enroll Now" button
   - Verify redirect to My Courses

### API Testing (using cURL or Postman):
```bash
# Get preferred courses
curl -X GET "http://localhost:8000/auth/api/preferred-courses/?username=john_doe" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Add to preferences
curl -X POST "http://localhost:8000/auth/api/preferred-courses/add/" \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","course_id":1}'

# Remove from preferences
curl -X POST "http://localhost:8000/auth/api/preferred-courses/remove/" \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","course_id":1}'
```

---

## Future Enhancements

1. **Recommended Courses**: Show AI-recommended courses based on preferences
2. **Price Tracking**: Notify users when preferred courses go on sale
3. **Similar Courses**: Suggest similar courses to preferred ones
4. **Progress Tracking**: Track progress in preferred courses
5. **Export List**: Download preferences as PDF
6. **Share Preferences**: Share your learning path with mentors
7. **Social Features**: See what other students prefer
8. **Email Notifications**: Weekly digest of preferred courses
9. **Smart Scheduling**: Auto-create learning schedules
10. **Achievement Badges**: Earn badges for completing preferred course paths

---

## Support & Troubleshooting

### Common Issues:

**Issue**: "Username is required" error
- **Solution**: Ensure user is logged in and username is passed correctly

**Issue**: Courses not loading
- **Solution**: Check API_URL in .env file and network connectivity

**Issue**: Add to preferences fails
- **Solution**: Verify course_id is valid and user has permission

**Issue**: Styling looks broken
- **Solution**: Clear browser cache and rebuild CSS

---

## Files Modified/Created

### Created Files:
```
frontend/skillhire-project/src/pages/PreferredCourses/
├── PreferredCourses.jsx
└── PreferredCourses.css

backend/django-auth-project-main/auth_app/
├── preferred_courses_api_views.py
└── migrations/0015_preferredcourse.py
```

### Modified Files:
```
frontend/skillhire-project/src/
└── App.jsx (added routes and import)

backend/django-auth-project-main/auth_app/
├── models.py (added PreferredCourse model)
└── urls.py (added API endpoints)
```

---

## Summary

The Preferred Courses feature is now fully implemented with:
- ✅ Beautiful, responsive frontend component
- ✅ Complete backend API with 5 endpoints
- ✅ Database schema with proper relationships
- ✅ Error handling and validation
- ✅ Authentication and authorization
- ✅ Mobile-optimized design
- ✅ Ready for production deployment

Users can now save their course preferences, manage their wishlist, and enroll in courses directly from the preferred courses page!
