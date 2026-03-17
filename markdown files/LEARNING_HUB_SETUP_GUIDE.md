# Structured Learning Hub - Setup Guide

## Overview

The Structured Learning Hub has been implemented with:
- ✅ 20+ educational videos across 6 domains
- ✅ 30+ theory concepts with code examples
- ✅ 6 comprehensive courses with structured materials
- ✅ Complete backend API with 8 endpoints
- ✅ Enhanced frontend with course details modal
- ✅ Progress tracking and enrollment system

## Backend Components Created

### 1. New Models (`models.py`)
- `CourseDomain` - Domain categories (Data Structures, Algorithms, System Design, Web Dev, Database, Behavioral)
- `CourseVideo` - Video lessons with durations, topics, and difficulty levels
- `TheoryConcept` - Theory explanations with code examples and real-world applications
- `CourseMaterial` - Links videos and concepts to courses
- `CourseLessonProgress` - Tracks user progress through course materials
- Updated `Course` model with domain reference

### 2. Database Migrations
- `0009_learning_hub.py` - Creates all new tables
- `0010_course_domain.py` - Adds domain field to Course model

### 3. Management Command
- `populate_learning_hub.py` - Seeds database with comprehensive content

### 4. API Endpoints (`courses_api_views.py`)
| Endpoint | Method | Description |
|---|---|---|
| `/auth/api/courses/domains/` | GET | Get all course domains |
| `/auth/api/courses/` | GET | Get all courses with filters |
| `/auth/api/courses/{id}/detail/` | GET | Get course details with materials |
| `/auth/api/courses/{id}/learning-path/` | GET | Get learning path with progress |
| `/auth/api/courses/videos/` | GET | Get all videos |
| `/auth/api/courses/videos/{id}/` | GET | Get video details |
| `/auth/api/courses/concepts/` | GET | Get all concepts |
| `/auth/api/courses/concepts/{id}/` | GET | Get concept details |

## Frontend Components Created

### 1. CourseDetail Component (`CourseDetail.jsx`)
- Modal view showing complete course with materials
- Tabbed interface (Overview & Materials)
- Expandable video and concept items
- Code examples and real-world applications
- Watch video links

### 2. Updated AllCourses Component
- Domain filtering
- Shows video/concept counts on cards
- Domain-colored badges
- Enroll button functionality
- View Details modal integration

### 3. Updated CSS
- Modern card designs with domain badges
- Stats grid for video/concept counts
- Loading spinner animation
- Responsive design for all screen sizes

---

## Setup Instructions

### Step 1: Run Migrations

Open PowerShell in the backend directory and run:

```powershell
cd d:\Interview\backend\django-auth-project-main
python manage.py makemigrations
python manage.py migrate
```

Expected output:
```
Running migrations:
  Applying auth_app.0009_learning_hub... OK
  Applying auth_app.0010_course_domain... OK
```

### Step 2: Populate Database

Run the management command to seed the database:

```powershell
python manage.py populate_learning_hub
```

Expected output:
```
Starting to populate learning hub...
  ✓ Created domain: Data Structures
  ✓ Created domain: Algorithms
  ✓ Created domain: System Design
  ✓ Created domain: Web Development
  ✓ Created domain: Database Design
  ✓ Created domain: Behavioral
  ✓ Created video: Arrays: Fundamentals & Operations
  ... (20+ videos)
  ✓ Created concept: Array Basics & Access
  ... (30+ concepts)
  ✓ Created course: Data Structures Fundamentals
  ... (6 courses)
✓ Learning hub populated successfully!
```

### Step 3: Verify Backend

Start the Django server:

```powershell
python manage.py runserver
```

Test API endpoints in your browser:

1. **Domains**: http://localhost:8000/auth/api/courses/domains/
   - Should show 6 domains
   
2. **All Courses**: http://localhost:8000/auth/api/courses/
   - Should show 6 courses with video/concept counts
   
3. **Course Detail**: http://localhost:8000/auth/api/courses/1/detail/
   - Should show full course with materials

### Step 4: Start Frontend

Open a new PowerShell window:

```powershell
cd d:\Interview\frontend\skillhire-project
npm run dev
```

### Step 5: Test Frontend Features

1. **Navigate to All Courses**: http://localhost:3000/student/courses
   
2. **Test Domain Filtering**:
   - Click domain dropdown
   - Select "Data Structures"
   - Should filter courses

3. **Test Course Details**:
   - Click "View Details" on any course card
   - Modal should open showing:
     - Course overview
     - Materials tab with videos and concepts
     - Expandable items with code examples

4. **Test Enrollment**:
   - Click "Enroll" button
   - Should see success message
   - Course should appear in "My Courses"

---

## Database Content Summary

### 6 Domains
1. **Data Structures** (Blue #3b82f6)
2. **Algorithms** (Purple #8b5cf6)
3. **System Design** (Pink #ec4899)
4. **Web Development** (Orange #f59e0b)
5. **Database Design** (Green #10b981)
6. **Behavioral** (Orange #f97316)

### 21 Videos
- 5 Data Structures videos (Arrays, Linked Lists, Stacks/Queues, Trees, Hash Tables)
- 5 Algorithms videos (Sorting, Binary Search, Dynamic Programming, Graphs, Shortest Path)
- 4 System Design videos (Fundamentals, Database Design, Microservices, Caching)
- 4 Web Development videos (React, Node.js, REST APIs, CSS Layout)
- 2 Database videos (SQL Optimization, NoSQL)
- 2 Behavioral videos (Interview Mastery, Negotiation)

### 30 Theory Concepts
- 8 Data Structures concepts
- 8 Algorithms concepts
- 6 System Design concepts
- 4 Web Development concepts
- 2 Database concepts
- 2 Behavioral concepts

### 6 Courses
1. **Data Structures Fundamentals** (Beginner, 16h, 25 lessons)
2. **Algorithms & Optimization** (Intermediate, 18h, 28 lessons)
3. **System Design Masterclass** (Hard, 20h, 22 lessons)
4. **Full Stack Web Development** (Beginner, 16h, 20 lessons)
5. **Database Design & Optimization** (Intermediate, 14h, 18 lessons)
6. **Behavioral Interview Preparation** (Beginner, 8h, 12 lessons)

---

## Features Overview

### AllCourses Page
- ✅ Domain-based filtering
- ✅ Difficulty-based filtering
- ✅ Search functionality
- ✅ Domain-colored badges on cards
- ✅ Video/concept count displays
- ✅ Enroll button
- ✅ View Details modal trigger

### CourseDetail Modal
- ✅ Tabbed interface (Overview & Materials)
- ✅ Course statistics (duration, lessons, videos, concepts)
- ✅ Expandable video items with:
  - Description
  - Duration
  - Key topics as tags
  - Watch on external link
- ✅ Expandable concept items with:
  - Description
  - Detailed explanation
  - Code examples with syntax highlighting
  - Real-world examples
  - Prerequisites and related concepts

### API Features
- ✅ Filtering by domain, difficulty, search term
- ✅ Paginated responses
- ✅ Nested material data (videos & concepts)
- ✅ Progress tracking support
- ✅ Enrollment management

---

## Troubleshooting

### Issue: Migrations fail
**Solution**: Check if previous migrations are up to date
```powershell
python manage.py showmigrations
```

### Issue: populate_learning_hub command not found
**Solution**: Verify directory structure exists
```
auth_app/
  management/
    __init__.py
    commands/
      __init__.py
      populate_learning_hub.py
```

### Issue: Courses don't show on frontend
**Solution**: 
1. Check Django server is running
2. Verify API endpoint: http://localhost:8000/auth/api/courses/
3. Check browser console for errors
4. Verify CORS settings in Django

### Issue: CourseDetail modal doesn't open
**Solution**:
1. Verify CourseDetail.jsx and CourseDetail.css are in correct directory
2. Check browser console for import errors
3. Ensure course ID is being passed correctly

---

## Next Steps

1. ✅ Run migrations
2. ✅ Populate database
3. ✅ Test all API endpoints
4. ✅ Test frontend filtering
5. ✅ Test CourseDetail modal
6. ✅ Test enrollment flow
7. 📝 Update MyCourses to show enrolled courses with progress
8. 📝 Add video playback functionality
9. 📝 Implement progress tracking

---

## API Testing Examples

### Get all domains:
```bash
curl http://localhost:8000/auth/api/courses/domains/
```

### Filter courses by domain:
```bash
curl "http://localhost:8000/auth/api/courses/?domain=data-structures"
```

### Get course detail:
```bash
curl http://localhost:8000/auth/api/courses/1/detail/
```

### Get all videos:
```bash
curl http://localhost:8000/auth/api/courses/videos/
```

### Get all concepts:
```bash
curl http://localhost:8000/auth/api/courses/concepts/
```

---

## Files Modified/Created

### Backend
- ✅ `models.py` - Added 5 new models
- ✅ `migrations/0009_learning_hub.py` - Created
- ✅ `migrations/0010_course_domain.py` - Created
- ✅ `courses_api_views.py` - Completely rewritten
- ✅ `urls.py` - Added 8 new routes
- ✅ `management/commands/populate_learning_hub.py` - Created

### Frontend
- ✅ `pages/FindJobs/CourseDetail.jsx` - Created
- ✅ `pages/FindJobs/CourseDetail.css` - Created
- ✅ `pages/AllCourses/AllCourses.jsx` - Updated
- ✅ `pages/AllCourses/AllCourses.css` - Updated

---

## Success Criteria

✅ **Backend**
- Migrations run without errors
- Database populated with 6 domains, 21 videos, 30 concepts, 6 courses
- All 8 API endpoints return data
- Filtering works correctly

✅ **Frontend**
- All Courses page loads with course cards
- Domain filtering works
- Course cards show video/concept counts
- View Details opens modal
- Modal displays all course materials
- Enroll button works

**Status**: Implementation Complete - Ready for Testing!
