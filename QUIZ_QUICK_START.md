# Quick Start - Database Population

## How to Complete the 120 Course Quiz System

### Step 1: Navigate to Backend Directory
```bash
cd "d:\convert\Interview\backend\django-auth-project-main"
```

### Step 2: Run the Population Script

**Option A: Direct Python Execution**
```bash
python populate_120_courses.py
```

**Option B: Django Shell**
```bash
python manage.py shell < populate_120_courses.py
```

**Option C: Within Django Shell**
```bash
python manage.py shell

# Then in the shell:
from populate_120_courses import main
main()
```

### Step 3: Verify Success

You should see output similar to:
```
========================================
✅ Database Population Complete!
========================================
Courses Created: 120
Quizzes Generated: 120
Total Questions Populated: 2,400
========================================

Successfully created all 120 courses with quizzes!
Each course has 20 questions.
```

### Step 4: Test API Endpoints

Once population is complete, test these endpoints:

**Get All Courses**
```bash
curl http://localhost:8000/api/courses/
```
Expected: Returns array of 120 courses

**Get Quiz for Course 1**
```bash
curl "http://localhost:8000/api/quizzes/course/1/"
```
Expected: Returns quiz object with 20 questions

**Test Multiple Courses**
```bash
curl "http://localhost:8000/api/quizzes/course/2/"
curl "http://localhost:8000/api/quizzes/course/3/"
curl "http://localhost:8000/api/quizzes/course/50/"
curl "http://localhost:8000/api/quizzes/course/120/"
```
Expected: Each returns 20 different questions specific to that course

### Step 5: Test Frontend

1. Start Django server:
```bash
python manage.py runserver
```

2. In another terminal, start React:
```bash
cd "d:\convert\Interview\frontend\skillhire-project"
npm start
```

3. In browser:
   - Navigate to AllCourses page
   - Click "Take Quiz" button on any course
   - Verify quiz loads with 20 questions
   - Submit quiz
   - Check profile for quiz history

---

## Troubleshooting

### Error: "ModuleNotFoundError: No module named 'all_courses_quiz_questions'"
**Solution**: Ensure `all_courses_quiz_questions.py` is in the correct directory:
- Should be: `d:\convert\Interview\backend\django-auth-project-main\`
- At same level as `manage.py`

### Error: "Course model not found"
**Solution**: Run Django migrations first:
```bash
python manage.py migrate
python manage.py migrate auth_app  # If needed
```

### Error: "Database is locked"
**Solution**: Close any other connections to the database:
```bash
# Kill any running Django servers in other terminals
# Then try again
```

### Quiz Button Not Showing in Frontend
**Solution**: 
1. Clear React build cache: `npm cache clean --force`
2. Rebuild: `npm start`
3. Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)

### 20 Questions Not Loading for Course
**Solution**:
1. Verify script ran successfully (2,400 questions message)
2. Check specific course ID in database:
```bash
python manage.py shell
# Then in shell:
from auth_app.models import Quiz
Quiz.objects.filter(course_id=1).first().question_set.count()
# Should return: 20
```

---

## Expected Results After Population

✅ **Database State**
- 120 Course objects created
- 120 Quiz objects created (1:1 with courses)
- 2,400 Question objects created (20 per quiz)
- 9,600 Option objects created (4 options per question)

✅ **API Behavior**
- GET `/api/courses/` returns 120 courses
- GET `/api/quizzes/course/{id}/` returns exactly 20 questions (varies by ID)
- GET `/api/quizzes/history/` returns user's quiz attempts
- POST `/api/quizzes/history/save/` saves quiz attempts

✅ **Frontend Behavior**
- AllCourses page: Every course card has "Take Quiz" button
- MyCourses page: Can click "Take Quiz" on enrolled courses
- Assessment page: Quiz loads with 20 questions specific to course
- Quiz submission: Results saved to user's history

---

## Cleanup (If Needed)

### Delete All Generated Quizzes and Questions
```bash
python manage.py shell

# Then in shell:
from auth_app.models import Course, Quiz, Question
Quiz.objects.all().delete()
Question.objects.all().delete()
# Or if starting fresh:
Course.objects.all().delete()

# Verify:
Quiz.objects.count()  # Should be 0
Question.objects.count()  # Should be 0
```

---

## Files Involved

| File | Purpose | Location |
|------|---------|----------|
| `all_courses_quiz_questions.py` | Question bank (2,400 questions) | `backend/django-auth-project-main/` |
| `populate_120_courses.py` | Population script | `backend/django-auth-project-main/` |
| `quiz_api_views.py` | Quiz API logic | `backend/django-auth-project-main/auth_app/` |
| `AllCourses.jsx` | Course listing with Take Quiz | `frontend/skillhire-project/src/pages/` |
| `MyCourses.jsx` | Enrolled courses with Take Quiz | `frontend/skillhire-project/src/pages/` |
| `AllCourses.css` | Button styling | `frontend/skillhire-project/src/pages/` |

---

**Status**: Ready for Production ✅
**Next Action**: Run the population script!
