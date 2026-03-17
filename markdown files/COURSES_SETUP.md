# All Courses Page - Database Setup

The All Courses page has been designed and connected. You need to run these commands to populate courses in the database:

## Step 1: Run Django Migrations

Open a new terminal and run:

```
bash
cd backend/django-auth-project-main
python manage.py makemigrations
python manage.py migrate
```

## Step 2: Populate Courses

After migrations, run the populate command:

```
bash
python manage.py populate_learning_hub
```

This will create:
- 6 course domains (Data Structures, Algorithms, System Design, Web Development, Database Design, Behavioral)
- 22+ educational videos
- 30+ theory concepts
- 6 comprehensive courses with materials

## API Endpoints

The following endpoints are already configured:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/api/courses/` | GET | Get all courses with filters |
| `/auth/api/courses/domains/` | GET | Get course domains |
| `/auth/api/courses/<id>/enroll/` | POST | Enroll in a course |
| `/auth/api/courses/<id>/detail/` | GET | Get course details |
| `/auth/api/my-courses/` | GET | Get user's enrolled courses |

### Filter Parameters

All courses endpoint supports:
- `?domain=<slug>` - Filter by domain
- `?difficulty=beginner|intermediate|hard|expert` - Filter by difficulty  
- `?search=<query>` - Search in title/description/topic

Example: `/auth/api/courses/?domain=algorithms&difficulty=beginner&search=sorting`

## Frontend Features

The AllCourses page includes:
- ✅ Domain filter dropdown
- ✅ Difficulty filter dropdown  
- ✅ Search bar
- ✅ Responsive 4-column grid (adapts to 2/1 columns)
- ✅ Course cards with: Role, Title, Difficulty, Description, Duration, Lessons, Concepts, Rating
- ✅ Enroll button with "Enrolled" state
- ✅ Duplicate enrollment prevention
- ✅ Dynamic filtering without page reload
