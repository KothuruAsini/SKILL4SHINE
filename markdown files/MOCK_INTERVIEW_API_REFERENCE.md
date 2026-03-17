# Mock Interview API Reference

## Base URL
```
Development: http://localhost:8000
Production: https://api.skillhire.com
```

---

## Interview Management APIs

### 1. Start Interview Session
**Create a new interview session and get an interview ID**

```http
POST /auth/api/interview/start/
Content-Type: application/json
```

#### Request Body
```json
{
  "user": "user_id_or_username",
  "interview_type": "technical",
  "difficulty_level": "intermediate",
  "duration_minutes": 30,
  "mode": "premium",
  "domain": "Full Stack"
}
```

#### Request Parameters
| Field | Type | Required | Values |
|-------|------|----------|--------|
| user | string | Yes | User ID or username |
| interview_type | string | Yes | `technical`, `behavioral`, `system_design` |
| difficulty_level | string | Yes | `beginner`, `intermediate`, `hard`, `expert` |
| duration_minutes | integer | Yes | 30-45 |
| mode | string | Yes | `free`, `premium` |
| domain | string | No | `Full Stack`, `Frontend`, `Backend`, etc. |

#### Success Response (200)
```json
{
  "success": true,
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Interview started successfully"
}
```

#### Error Response (404/500)
```json
{
  "error": "User not found",
  "status": 404
}
```

---

### 2. Save Question Answer
**Save a candidate's answer to an interview question**

```http
POST /auth/api/interview/save-answer/
Content-Type: application/json
```

#### Request Body
```json
{
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "question_id": "t-i-2",
  "answer_text": "I would first profile the API to identify the bottleneck...",
  "code_solution": "def optimize_api(data):\n    # optimized code\n    return result"
}
```

#### Request Parameters
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| interview_id | string | Yes | UUID from start_interview() |
| question_id | string | Yes | Question ID from question bank |
| answer_text | string | No | Text response |
| code_solution | string | No | Code if coding challenge |

#### Success Response (200)
```json
{
  "success": true,
  "saved_at": "2024-01-15T10:30:45Z"
}
```

#### Error Response
```json
{
  "error": "Interview not found",
  "status": 404
}
```

---

### 3. End Interview Session
**Finalize interview, calculate score, and generate recommendation**

```http
POST /auth/api/interview/end/
Content-Type: application/json
```

#### Request Body
```json
{
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "violations_count": 2
}
```

#### Request Parameters
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| interview_id | string | Yes | UUID from start_interview() |
| violations_count | integer | Yes | Number of proctoring violations |

#### Success Response (200)
```json
{
  "success": true,
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "score": 72,
  "recommendation": "HIRE",
  "feedback": "Good overall performance with strong problem-solving skills...",
  "violations": 2,
  "penalty_applied": -10,
  "questions_answered": 8,
  "total_questions": 8,
  "completion_rate": 100,
  "ended_at": "2024-01-15T10:45:30Z"
}
```

#### Score Breakdown
```
Base Score = (Completion% × 0.5) + (Depth% × 0.3) + (Code% × 0.2)
Difficulty Adj = -5 (hard) or -10 (expert)
Violation Penalty = violations × 5
Final Score = Base - Penalty (min: 0)
```

#### Recommendation Mapping
| Score | Recommendation |
|-------|-----------------|
| 80+ | STRONG_HIRE |
| 65-79 | HIRE |
| 50-64 | LEAN_HIRE |
| <50 | NO_HIRE |

---

### 4. Get Interview Details
**Retrieve full interview data with Q&A transcript**

```http
GET /auth/api/interview/{interview_id}/details/
```

#### URL Parameters
| Field | Type | Required |
|-------|------|----------|
| interview_id | string | Yes |

#### Success Response (200)
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user": "john_doe",
  "interview_type": "technical",
  "difficulty": "intermediate",
  "mode": "premium",
  "score": 72,
  "recommendation": "HIRE",
  "started_at": "2024-01-15T10:30:00Z",
  "ended_at": "2024-01-15T10:45:30Z",
  "violations_count": 2,
  "questions": [
    {
      "question_id": "t-i-1",
      "question_text": "Explain how you would optimize a slow API...",
      "answer": "I would first profile the API...",
      "code": "",
      "score": 85,
      "feedback": "Excellent approach with clear explanation"
    },
    {
      "question_id": "code-i-1",
      "question_text": "Valid parentheses coding challenge",
      "answer": "Stack-based approach",
      "code": "def isValid(s):\n    stack = []...",
      "score": 75,
      "feedback": "Good solution, could optimize space"
    }
  ],
  "proctoring_alerts": [
    {
      "alert_type": "looking_away",
      "severity": "medium",
      "created_at": "2024-01-15T10:35:20Z"
    },
    {
      "alert_type": "looking_away",
      "severity": "medium",
      "created_at": "2024-01-15T10:38:45Z"
    }
  ]
}
```

---

### 5. Get User Interview History
**Retrieve all interviews for a user with pagination**

```http
GET /auth/api/interview/history/{username}/
```

#### URL Parameters
| Field | Type | Required |
|-------|------|----------|
| username | string | Yes |

#### Query Parameters
| Field | Type | Default | Notes |
|-------|------|---------|-------|
| page | integer | 1 | Page number |
| limit | integer | 10 | Results per page |

#### Example Request
```
GET /auth/api/interview/history/john_doe/?page=1&limit=10
```

#### Success Response (200)
```json
{
  "total": 25,
  "page": 1,
  "limit": 10,
  "pages": 3,
  "interviews": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "interview_type": "technical",
      "difficulty": "intermediate",
      "score": 72,
      "recommendation": "HIRE",
      "date": "2024-01-15T10:45:30Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "interview_type": "behavioral",
      "difficulty": "beginner",
      "score": 88,
      "recommendation": "STRONG_HIRE",
      "date": "2024-01-14T14:20:00Z"
    }
  ]
}
```

---

## Proctoring APIs

### 6. Report Proctoring Alert
**Send a proctoring violation alert during interview**

```http
POST /auth/api/interview/proctoring/alert/
Content-Type: application/json
```

#### Request Body
```json
{
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "alert_type": "looking_away",
  "severity": "medium",
  "metadata": {
    "confidence": 0.75,
    "description": "Head turned left for 3+ seconds",
    "head_direction": "left"
  }
}
```

#### Request Parameters
| Field | Type | Required | Values |
|-------|------|----------|--------|
| interview_id | string | Yes | UUID from start_interview() |
| alert_type | string | Yes | `face_not_visible`, `multiple_faces`, `looking_away`, `phone_detected` |
| severity | string | Yes | `high`, `medium`, `low` |
| metadata | object | No | Custom JSON data |

#### Alert Types Reference
| Type | Severity | Description |
|------|----------|-------------|
| face_not_visible | High | No face detected in view |
| multiple_faces | High | More than one person detected |
| looking_away | Medium | Head turned significantly |
| phone_detected | High | Suspicious object detected |
| side_talking | Medium | Third person in background |

#### Success Response (201)
```json
{
  "success": true,
  "alert_id": "alert_550e8400",
  "created_at": "2024-01-15T10:35:20Z",
  "message": "Alert recorded"
}
```

#### Violation Penalties
```
Per Alert:
- High Severity: -5 points (count as 1 violation)
- Medium Severity: -2 points (count as 0.5 violation)
- Low Severity: -1 point (count as 0.2 violation)

Example:
- 2× High + 1× Medium = -12 points
- Base 85% - 12% = 73%
```

---

### 7. Face Presence Check
**Send real-time face detection data to backend**

```http
POST /auth/api/interview/proctoring/face-check/
Content-Type: application/json
```

#### Request Body
```json
{
  "interview_id": "550e8400-e29b-41d4-a716-446655440000",
  "face_detected": true,
  "face_count": 1,
  "confidence": 0.92,
  "head_turn": "straight"
}
```

#### Request Parameters
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| interview_id | string | Yes | UUID from start_interview() |
| face_detected | boolean | Yes | Is face present? |
| face_count | integer | Yes | Number of faces (0-N) |
| confidence | float | Yes | 0.0-1.0 confidence score |
| head_turn | string | Yes | `straight`, `left`, `right` |

#### Success Response (200)
```json
{
  "success": true,
  "processed": true,
  "alerts_generated": 0,
  "timestamp": "2024-01-15T10:35:21Z"
}
```

#### Continuous Sending
- Send every 500ms during interview
- Backend processes and logs all data
- Alerts only generated for violations
- Used for analytics and proctoring

---

## Error Handling

### Common HTTP Status Codes
| Code | Meaning | Reason |
|------|---------|--------|
| 200 | OK | Request successful |
| 201 | Created | Resource created (alert) |
| 400 | Bad Request | Invalid parameters |
| 403 | Forbidden | Permission denied |
| 404 | Not Found | Interview/User not found |
| 500 | Server Error | Backend error |

### Error Response Format
```json
{
  "error": "User not found",
  "status": 404,
  "timestamp": "2024-01-15T10:35:20Z"
}
```

---

## Rate Limiting

### API Thresholds
- Max requests per minute: 60
- Max file size: 10 MB
- Interview duration: 30-45 minutes
- Face data sent: every 500ms

---

## Authentication

### Session-Based (Current)
```javascript
// No explicit auth header needed
// Uses Django session cookies
// User identified via session
```

### Future: JWT Token
```http
Authorization: Bearer {jwt_token}
```

---

## CORS Configuration

### Allowed Origins
```
http://localhost:5173
http://localhost:3000
https://skillhire.com
https://*.skillhire.com
```

### Allowed Methods
- GET
- POST
- OPTIONS

### Allowed Headers
- Content-Type
- Authorization

---

## Examples

### Complete Interview Flow

**1. Start**
```bash
curl -X POST http://localhost:8000/auth/api/interview/start/ \
  -H "Content-Type: application/json" \
  -d '{
    "user": "john_doe",
    "interview_type": "technical",
    "difficulty_level": "intermediate",
    "duration_minutes": 30,
    "mode": "premium"
  }'
```

**Response:**
```json
{
  "success": true,
  "interview_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**2. Save Answers (Multiple Calls)**
```bash
curl -X POST http://localhost:8000/auth/api/interview/save-answer/ \
  -H "Content-Type: application/json" \
  -d '{
    "interview_id": "550e8400-e29b-41d4-a716-446655440000",
    "question_id": "t-i-1",
    "answer_text": "..."
  }'
```

**3. Send Face Data (Every 500ms)**
```bash
curl -X POST http://localhost:8000/auth/api/interview/proctoring/face-check/ \
  -H "Content-Type: application/json" \
  -d '{
    "interview_id": "550e8400-e29b-41d4-a716-446655440000",
    "face_detected": true,
    "face_count": 1,
    "confidence": 0.92,
    "head_turn": "straight"
  }'
```

**4. Report Violations**
```bash
curl -X POST http://localhost:8000/auth/api/interview/proctoring/alert/ \
  -H "Content-Type: application/json" \
  -d '{
    "interview_id": "550e8400-e29b-41d4-a716-446655440000",
    "alert_type": "looking_away",
    "severity": "medium",
    "metadata": {"confidence": 0.8}
  }'
```

**5. End Interview**
```bash
curl -X POST http://localhost:8000/auth/api/interview/end/ \
  -H "Content-Type: application/json" \
  -d '{
    "interview_id": "550e8400-e29b-41d4-a716-446655440000",
    "violations_count": 2
  }'
```

**Response:**
```json
{
  "success": true,
  "score": 72,
  "recommendation": "HIRE"
}
```

---

## Best Practices

### Frontend Implementation
1. Always get interview_id before starting face detection
2. Send face data continuously (every 500ms)
3. Log all API errors to console for debugging
4. Show user-friendly error messages
5. Implement retry logic for failed requests

### Backend Validation
1. Validate interview_id exists
2. Check interview status (started, not ended)
3. Update violation count incrementally
4. Persist all data to database
5. Return proper HTTP status codes

### Data Integrity
1. Never trust client-side scoring
2. Recalculate score on backend
3. Log all violations with timestamps
4. Immutable interview records post-submit
5. Audit trail for compliance

---

## Testing Endpoints

### Using Postman
1. Create new collection: "Interview API"
2. Add requests for each endpoint
3. Use environment variables for interview_id
4. Test both success and error cases

### Using curl
```bash
# Test connection
curl -X GET http://localhost:8000/auth/

# Test interview start
curl -X POST http://localhost:8000/auth/api/interview/start/ \
  -H "Content-Type: application/json" \
  -d '{"user":"test","interview_type":"technical",...}'
```

---

## Troubleshooting

### 404 Interview Not Found
- Verify interview_id is correct UUID format
- Check interview exists in database
- Ensure interview session started before operations

### CORS Error
- Check allowed origins in Django settings
- Add localhost:5173 to CORS_ALLOWED_ORIGINS
- Verify Content-Type header is application/json

### Face Detection Not Working
- Verify face-check endpoint returns 200
- Check interview_id passed to FaceRecognition component
- Look for JavaScript errors in console

### Score Calculation Issues
- Verify violations_count is accurate integer
- Check formula: score - (violations × 5)
- Ensure min score is 0, not negative

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01 | Initial release |
| 1.1.0 | TBD | JWT authentication |
| 1.2.0 | TBD | Video recording storage |
| 2.0.0 | TBD | Real-time analytics |

---

**API Documentation Complete** ✅
**Last Updated**: January 2024
**Maintained By**: Development Team
