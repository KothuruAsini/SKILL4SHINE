# Streak Tracking API - Complete Documentation

## 📋 Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication](#authentication)
4. [API Endpoints](#api-endpoints)
5. [Data Models](#data-models)
6. [Examples](#examples)
7. [Error Handling](#error-handling)

---

## Overview

The Streak Tracking API is a scalable Node.js backend built with Express.js and MongoDB. It provides a complete system for tracking user consistency, calculating streaks, and managing activity calendars for 2026 (JAN–DEC).

### Key Features

- ✅ Real-time streak calculation
- ✅ Automatic streak reset on missed days
- ✅ Full year calendar view (12 months)
- ✅ Optimized MongoDB queries with indexing
- ✅ RESTful endpoints with validation
- ✅ Leaderboard functionality
- ✅ Bulk import support
- ✅ Complete activity history

---

## Getting Started

### Prerequisites

- Node.js >= 14.0
- MongoDB >= 4.0
- npm or yarn

### Installation

```bash
# 1. Navigate to project directory
cd backend/streak-tracking-api

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Update .env with your MongoDB URI
MONGODB_URI=mongodb://localhost:27017/streak_tracking
PORT=8001

# 5. Start the server
npm run dev       # Development with nodemon
npm start         # Production
```

### Verify Installation

```bash
# Check health
curl http://localhost:8001/api/streak/health

# View API documentation
curl http://localhost:8001/api/docs
```

---

## Authentication

Currently, the API uses simple user ID-based identification. In production, implement JWT authentication:

```javascript
// Example: Add JWT middleware
const token = req.headers.authorization?.replace('Bearer ', '');
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const userId = decoded.userId;
```

---

## API Endpoints

### Base URL

```
http://localhost:8001/api/streak
```

---

### Activity Tracking

#### 1. Mark Activity

Mark activity for a user on a specific date.

```http
POST /api/streak/:userId/mark-activity
Content-Type: application/json

{
  "date": "2026-02-18",
  "activityType": "interview",
  "details": "Completed 3 mock interviews"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Activity recorded successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "currentStreak": 7,
    "maxStreak": 7,
    "totalDaysCompleted": 45,
    "streakChanged": true
  }
}
```

**Parameters:**
- `userId` (required): MongoDB ObjectId
- `date` (optional): ISO 8601 format (YYYY-MM-DD), defaults to today
- `activityType` (optional): interview, course, practice, coding, other
- `details` (optional): String (max 500 chars)

---

#### 2. Quick Check-In (Today)

Mark activity for today.

```http
POST /api/streak/:userId/check-in
Content-Type: application/json

{
  "activityType": "coding",
  "description": "Solved 5 DSA problems"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Activity recorded successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "date": "2026-02-18",
    "currentStreak": 7,
    "maxStreak": 21,
    "totalDaysCompleted": 45
  }
}
```

---

#### 3. Delete Activity

Remove activity for a specific date.

```http
DELETE /api/streak/:userId/activity
Content-Type: application/json

{
  "date": "2026-02-18"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Activity removed successfully",
  "data": {
    "currentStreak": 6,
    "maxStreak": 21,
    "totalDays": 44
  }
}
```

---

### Streak Statistics

#### 4. Get Complete Streak Stats

Get all streak statistics for a user.

```http
GET /api/streak/:userId/stats
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "currentStreak": 7,
    "maxStreak": 21,
    "totalDaysCompleted": 45,
    "lastActivityDate": "2026-02-18T00:00:00.000Z",
    "daysUntilBreak": 0,
    "consistencyPercentage": 12,
    "currentYearStats": {
      "year": 2026,
      "daysActive": 45,
      "consistency": 12
    },
    "isActive": true
  }
}
```

---

#### 5. Get Current Streak

Get only the current streak count.

```http
GET /api/streak/:userId/current-streak
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "currentStreak": 7,
    "maxStreak": 21,
    "totalDaysCompleted": 45,
    "lastActivityDate": "2026-02-18T00:00:00.000Z",
    "daysUntilBreak": 0
  }
}
```

---

#### 6. Get Last Activity

Get last activity information.

```http
GET /api/streak/:userId/last-activity
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "lastActivityDate": "2026-02-18T00:00:00.000Z",
    "lastActivityDateString": "2026-02-18",
    "hasActivityToday": true,
    "totalActivities": 45
  }
}
```

---

### Calendar Data

#### 7. Get Monthly Calendar

Get calendar data for a specific month (JAN 2026 - DEC 2026).

```http
GET /api/streak/:userId/calendar/month?year=2026&month=2
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "month": 2,
    "totalDaysInMonth": 28,
    "activeDays": [1, 2, 3, 4, 5, 6, 7, 15, 16, 17, 18, 19],
    "activityCount": 12
  }
}
```

**Query Parameters:**
- `year` (required): 2020-2030
- `month` (required): 1-12

---

#### 8. Get Full Year Calendar

Get calendar for all 12 months.

```http
GET /api/streak/:userId/calendar/year?year=2026
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "totalDaysActive": 45,
    "months": {
      "1": {
        "year": 2026,
        "month": 1,
        "totalDaysInMonth": 31,
        "activeDays": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        "activityCount": 10
      },
      "2": {
        "year": 2026,
        "month": 2,
        "totalDaysInMonth": 28,
        "activeDays": [1, 2, 3, 4, 5, 6, 7, 15, 16, 17, 18, 19],
        "activityCount": 12
      }
      // ... months 3-12
    }
  }
}
```

---

#### 9. Check Activity on Date

Check if user has activity on a specific date.

```http
GET /api/streak/:userId/has-activity?date=2026-02-18
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "date": "2026-02-18",
    "hasActivity": true
  }
}
```

---

#### 10. Get Activity Range

Get activities within a date range.

```http
GET /api/streak/:userId/activity-range?startDate=2026-01-01&endDate=2026-02-28
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "startDate": "2026-01-01",
    "endDate": "2026-02-28",
    "activitiesCount": 22,
    "activities": [
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
      // ... sorted dates
    ]
  }
}
```

---

### Bulk Operations

#### 11. Bulk Import Dates

Import multiple activity dates at once.

```http
POST /api/streak/:userId/bulk-import
Content-Type: application/json

{
  "dates": [
    "2026-01-01",
    "2026-01-02",
    "2026-01-03",
    "2026-01-04",
    "2026-01-05"
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Bulk import completed",
  "data": {
    "totalAttempted": 5,
    "successCount": 5,
    "failureCount": 0,
    "currentStreak": 5,
    "maxStreak": 5,
    "totalDaysCompleted": 5
  }
}
```

---

### Leaderboard & Analytics

#### 12. Get Leaderboard

Get top streakers in the system.

```http
GET /api/streak/leaderboard?limit=10&page=1
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "userId": "507f1f77bcf86cd799439012",
        "currentStreak": 45,
        "maxStreak": 90,
        "totalDaysCompleted": 180,
        "lastActivityDate": "2026-02-18T00:00:00.000Z"
      },
      {
        "userId": "507f1f77bcf86cd799439013",
        "currentStreak": 30,
        "maxStreak": 60,
        "totalDaysCompleted": 120,
        "lastActivityDate": "2026-02-18T00:00:00.000Z"
      }
      // ... more users
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 10,
      "pages": 15
    }
  }
}
```

**Query Parameters:**
- `limit` (optional): 1-100, default 10
- `page` (optional): starting from 1, default 1

---

#### 13. Get Breaking Streaks

Get users whose streaks are about to break (inactive for 1+ days).

```http
GET /api/streak/breaking-streaks
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "count": 3,
    "streaks": [
      {
        "userId": "507f1f77bcf86cd799439014",
        "currentStreak": 12,
        "lastActivityDate": "2026-02-16T00:00:00.000Z"
      }
    ]
  }
}
```

---

### Utility Endpoints

#### 14. Recalculate Streak

Recalculate streak based on activity history (for data integrity).

```http
POST /api/streak/:userId/recalculate
```

**Response (200):**
```json
{
  "success": true,
  "message": "Streak recalculated successfully",
  "data": {
    "currentStreak": 7,
    "maxStreak": 21,
    "totalDays": 45
  }
}
```

---

#### 15. Health Check

Check API health status.

```http
GET /api/streak/health
```

**Response (200):**
```json
{
  "success": true,
  "message": "Streak API is healthy",
  "data": {
    "status": "OK",
    "totalUsers": 143,
    "timestamp": "2026-02-18T10:30:45.123Z"
  }
}
```

---

## Data Models

### Streak Schema

```javascript
{
  userId: ObjectId,                    // Reference to user
  currentStreak: Number,               // Active consecutive days
  maxStreak: Number,                   // Best streak ever achieved
  totalDaysCompleted: Number,          // Total days with activity
  lastActivityDate: Date,              // Last recorded activity
  activityDates: [String],             // Array of dates (YYYY-MM-DD format)
  currentYearStats: {
    year: Number,
    daysActive: Number,
    consistency: Number                // 0-100 percentage
  },
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Examples

### Example 1: User First Check-in

```bash
# User checks in for first time
curl -X POST http://localhost:8001/api/streak/507f1f77bcf86cd799439011/check-in \
  -H "Content-Type: application/json" \
  -d '{
    "activityType": "coding",
    "description": "Started learning"
  }'

# Response:
{
  "success": true,
  "data": {
    "currentStreak": 1,
    "maxStreak": 1,
    "totalDaysCompleted": 1
  }
}
```

### Example 2: Consecutive Days (Day 7)

```bash
# Day 7 - User checks in (consecutive)
curl -X POST http://localhost:8001/api/streak/507f1f77bcf86cd799439011/check-in

# Streak continues: 1 → 2 → 3 → 4 → 5 → 6 → 7

# Response:
{
  "success": true,
  "data": {
    "currentStreak": 7,
    "maxStreak": 7,
    "totalDaysCompleted": 7
  }
}
```

### Example 3: Streak Reset (Missed a Day)

```bash
# Missing day 8, checking in on day 9
# System detects gap > 1 day, resets streak

curl -X POST http://localhost:8001/api/streak/507f1f77bcf86cd799439011/check-in

# Response:
{
  "success": true,
  "data": {
    "currentStreak": 1,      // Reset!
    "maxStreak": 7,          // Preserved
    "totalDaysCompleted": 8
  }
}
```

### Example 4: View Full Year Calendar

```bash
curl -X GET "http://localhost:8001/api/streak/507f1f77bcf86cd799439011/calendar/year?year=2026"

# Returns all 12 months with activity data
```

### Example 5: Bulk Import History

```bash
curl -X POST http://localhost:8001/api/streak/507f1f77bcf86cd799439011/bulk-import \
  -H "Content-Type: application/json" \
  -d '{
    "dates": [
      "2026-01-01", "2026-01-02", "2026-01-03",
      "2026-01-04", "2026-01-05", "2026-01-06",
      "2026-01-07", "2026-01-08", "2026-01-09",
      "2026-01-10"
    ]
  }'

# Response: Success with recalculated streak
```

---

## Error Handling

### Common Error Responses

#### 400 - Validation Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "date",
      "message": "Invalid date format. Use ISO 8601 format (YYYY-MM-DD)"
    }
  ]
}
```

#### 404 - Not Found

```json
{
  "success": false,
  "message": "Streak record not found for this user"
}
```

#### 500 - Server Error

```json
{
  "success": false,
  "message": "Error marking activity",
  "error": "Database connection failed"
}
```

---

## Streak Logic

### How Streaks Work

1. **First Activity**: Current streak = 1, Max streak = 1
2. **Consecutive Day**: Current streak increments by 1
3. **Missed Day** (gap > 1): Current streak resets to 1
4. **Max Streak**: Never decreases, updated when current exceeds it

### Streak Timeline Example

```
Jan 1  → Current: 1, Max: 1   ✓ Activity
Jan 2  → Current: 2, Max: 2   ✓ Activity
Jan 3  → Current: 3, Max: 3   ✓ Activity
...
Jan 10 → Current: 10, Max: 10 ✓ Activity
Jan 11 → Current: 0, Max: 10  ✗ No activity
Jan 12 → Current: 0, Max: 10  ✗ No activity
Jan 13 → Current: 1, Max: 10  ✓ Activity (streak resets)
Jan 14 → Current: 2, Max: 10  ✓ Activity
```

---

## Performance Optimization

### Indexing Strategy

- `userId` + `isActive`: Fast user lookups
- `lastActivityDate`: Recent activity queries
- `activityDates`: Date range searches

### Query Optimization

- Select only required fields
- Use lean() for read-only queries
- Pagination for large leaderboards
- Sort efficiently with indexes

---

## Production Deployment

### Recommended Setup

1. **Environment Variables**
   - Use strong JWT secret
   - Secure MongoDB URI with authentication
   - Set NODE_ENV=production

2. **Database**
   - Enable MongoDB replication
   - Set up automated backups
   - Create read replicas for analytics

3. **Server**
   - Use process manager (PM2)
   - Enable HTTPS
   - Set up rate limiting
   - Configure CORS for frontend

4. **Monitoring**
   - Enable Morgan logging
   - Set up error tracking (Sentry)
   - Monitor API response times
   - Alert on failures

---

## Support

For issues or questions, refer to:
- API Documentation: GET /api/docs
- Health Status: GET /api/streak/health
- Code: See comments in each controller method

