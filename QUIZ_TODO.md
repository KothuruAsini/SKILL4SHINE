# Quiz Module Implementation TODO - Updated

## Step 1: Enhanced Quiz Generation Script ✅ COMPLETED
- [x] Created comprehensive question bank for all course topics in generate_quiz_questions.py
- [x] Each course topic has questions in the pool (can be up to 20)

## Step 2: Backend API Views ✅ COMPLETED
- [x] Updated quiz_api_views.py with new constants:
  - `QUIZ_QUESTION_POOL_SIZE = 20` - questions per course in the pool
  - `QUESTIONS_PER_ATTEMPT = 10` - questions delivered per attempt
- [x] Added `_get_zigzag_questions()` function for even question distribution
- [x] Modified `quiz_by_course` to use zig-zag algorithm
- [x] Added `questions_delivered` field to API response

## Step 3: Frontend CourseQuiz Component - Ready
- Frontend should work with new API - displays questions array from response

## Step 4: Testing
- [ ] Run the quiz generation script to populate questions
- [ ] Test quiz taking with 10 questions per attempt
- [ ] Verify zig-zag distribution across multiple attempts
- [ ] Verify quiz history persistence

## Key Changes Made:
1. **Question Pool**: Each course now has 20 questions in its question bank
2. **Questions per Attempt**: Each quiz attempt delivers 10 random questions
3. **Zig-Zag Algorithm**: Questions are distributed in a pattern that ensures variety across attempts:
   - Questions are split into two halves
   - Questions are interleaved from both halves
   - This ensures different questions appear in each attempt

## How Zig-Zag Works:
For a pool of 20 questions and 10 questions per attempt:
- The algorithm shuffles both halves independently
- Then interleaves them in a zig-zag pattern
- This ensures users get a good mix of questions from the entire pool
- Each attempt will be different from previous ones

