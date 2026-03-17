# Quiz System Enhancement Plan

## Information Gathered

### Current Implementation:
1. **Backend (quiz_api_views.py)**:
   - `QUIZ_QUESTION_LIMIT = 20` - currently delivers 20 questions per attempt
   - Uses `_get_question_bank_for_course()` to get questions from generate_quiz_questions.py
   - Shuffles questions and returns up to `QUIZ_QUESTION_LIMIT`
   - Falls back to generic questions if course-specific ones aren't found

2. **Question Bank (generate_quiz_questions.py)**:
   - Contains ~50 questions per topic (Web Development, DSA, Python, JavaScript, Database, ML)
   - Questions are stored in `QUIZ_QUESTIONS` dictionary
   - Currently generates 50 quizzes total distributed among courses

3. **Frontend (CourseQuiz.jsx)**:
   - Fetches quiz from `/api/quizzes/course/{courseId}/`
   - Displays questions one by one with timer
   - Supports navigation between questions
   - Shows results after submission

### User Requirements:
1. Each course should have **20 quiz questions** in its question pool
2. Each attempt should give **10 random questions**
3. Questions should be delivered in a **zig-zag manner** (meaning evenly distributed from the pool to avoid repetition across attempts)

## Plan

### Step 1: Update Backend Constants
- [ ] Modify `quiz_api_views.py` to set:
  - `QUIZ_QUESTION_POOL_SIZE = 20` (questions per course in the pool)
  - `QUESTIONS_PER_ATTEMPT = 10` (questions delivered per quiz attempt)

### Step 2: Implement Zig-Zag Question Selection Algorithm
- [ ] Create a function that distributes questions evenly from the pool
- [ ] Use a pattern like: first question from 1-10, second from 11-20, third from 1-10, etc.
- [ ] Add randomization within each segment

### Step 3: Enhance Question Generation
- [ ] Ensure each course topic has exactly 20 questions in the pool
- [ ] Update generate_quiz_questions.py if needed

### Step 4: Test the Implementation
- [ ] Verify 20 questions per course in the pool
- [ ] Verify 10 questions delivered per attempt
- [ ] Verify zig-zag distribution across multiple attempts

## Dependent Files to be Edited:
1. `backend/django-auth-project-main/auth_app/quiz_api_views.py` - Main logic changes
2. `backend/django-auth-project-main/generate_quiz_questions.py` - Ensure 20 questions per course

## Followup Steps:
- Run the quiz generation script to populate questions
- Test the API endpoints to verify the changes
- Verify frontend displays correctly with new question count

