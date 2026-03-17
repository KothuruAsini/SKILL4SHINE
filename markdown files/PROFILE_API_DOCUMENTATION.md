# Profile API Documentation

## Complete Backend API for Profile Management

This documentation covers all the API endpoints for managing user profiles, including uploads, CRUD operations for all profile sections, and data persistence.

---

## Authentication

All endpoints require authentication via JWT Bearer token:

```
Authorization: Bearer <your_jwt_token>
```

The token should be included in the request headers.

---

## Base URL

```
http://localhost:8000
```

---

## API Endpoints

### 1. Profile Management

#### Get Complete Profile
```http
GET /api/profile/
```

**Response:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "location": "San Francisco, CA",
  "college": "Stanford University",
  "about": "Software Engineer passionate about...",
  "avatar": "http://localhost:8000/media/avatars/profile.jpg",
  "banner": "http://localhost:8000/media/banners/banner.jpg",
  "rank": 1,
  "totalPoints": 1500,
  "streak": 7,
  "maxStreak": 15,
  "socialLinks": {
    "linkedin": "https://linkedin.com/in/johndoe",
    "github": "https://github.com/johndoe",
    "website": "https://johndoe.com",
    "leetcode": "johndoe"
  },
  "education": [...],
  "workExperience": [...],
  "projects": [...],
  "certificates": [...],
  "achievements": [...],
  "responsibilities": [...],
  "skills": ["Python", "JavaScript", "React"],
  "resume": {
    "id": 1,
    "filename": "resume.pdf",
    "size": 1024000,
    "url": "http://localhost:8000/media/resumes/resume.pdf",
    "uploaded_at": "2026-02-17T10:00:00Z"
  }
}
```

#### Update Basic Profile
```http
PUT /api/profile/
PATCH /api/profile/
```

**Request Body:**
```json
{
  "phone": "+1234567890",
  "location": "New York, NY",
  "college": "MIT",
  "about": "Updated bio text..."
}
```

**Response:**
```json
{
  "message": "Profile updated successfully"
}
```

---

### 2. File Uploads

#### Upload Avatar
```http
POST /api/profile/avatar/
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: Image file (JPG, PNG, GIF, WebP)

**Validation:**
- Max size: 5MB
- Min dimensions: 200x200px
- Max dimensions: 2048x2048px

**Response:**
```json
{
  "message": "Avatar uploaded successfully",
  "url": "http://localhost:8000/media/avatars/user_123_avatar.jpg"
}
```

#### Upload Banner
```http
POST /api/profile/banner/
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: Image file (JPG, PNG, GIF, WebP)

**Validation:**
- Max size: 5MB
- Min dimensions: 800x200px
- Max dimensions: 4096x2048px

**Response:**
```json
{
  "message": "Banner uploaded successfully",
  "url": "http://localhost:8000/media/banners/user_123_banner.jpg"
}
```

#### Upload Resume
```http
POST /api/profile/resume/
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: Document file (PDF, DOC, DOCX)

**Validation:**
- Max size: 10MB
- Allowed types: PDF, DOC, DOCX

**Response:**
```json
{
  "message": "Resume uploaded successfully",
  "resume": {
    "id": 1,
    "filename": "john_doe_resume.pdf",
    "size": 2048000,
    "url": "http://localhost:8000/media/resumes/resume.pdf"
  }
}
```

#### Delete Resume
```http
DELETE /api/profile/resume/delete/
```

**Response:**
```json
{
  "message": "Resume deleted successfully"
}
```

---

### 3. Social Links

#### Update Social Links
```http
PATCH /api/profile/social-links/
PUT /api/profile/social-links/
```

**Request Body:**
```json
{
  "linkedin": "https://linkedin.com/in/johndoe",
  "github": "https://github.com/johndoe",
  "website": "https://johndoe.com",
  "leetcode": "johndoe",
  "twitter": "https://twitter.com/johndoe"
}
```

**Response:**
```json
{
  "message": "Social links updated successfully"
}
```

---

### 4. Skills Management

#### Add Skill
```http
POST /api/profile/skills/add/
```

**Request Body:**
```json
{
  "name": "Python"
}
```

**Response:**
```json
{
  "message": "Skill added successfully",
  "skill": "Python"
}
```

#### Remove Skill
```http
POST /api/profile/skills/remove/
DELETE /api/profile/skills/remove/
```

**Request Body:**
```json
{
  "name": "Python"
}
```

**Response:**
```json
{
  "message": "Skill removed successfully"
}
```

---

### 5. Work Experience

#### Add Work Experience
```http
POST /api/profile/experience/add/
```

**Request Body:**
```json
{
  "role": "Software Engineer",
  "company": "Google",
  "start_date": "Jan 2020",
  "end_date": "Dec 2022",
  "current": false,
  "description": "Developed scalable web applications..."
}
```

**Response:**
```json
{
  "message": "Work experience added successfully",
  "id": 1
}
```

#### Update Work Experience
```http
PUT /api/profile/experience/{id}/update/
PATCH /api/profile/experience/{id}/update/
```

**Request Body:** (Same as Add)

**Response:**
```json
{
  "message": "Work experience updated successfully"
}
```

#### Delete Work Experience
```http
DELETE /api/profile/experience/{id}/delete/
```

**Response:**
```json
{
  "message": "Work experience deleted successfully"
}
```

---

### 6. Education

#### Add Education
```http
POST /api/profile/education/add/
```

**Request Body:**
```json
{
  "school": "Stanford University",
  "degree": "Bachelor of Science",
  "field": "Computer Science",
  "start_date": "2016",
  "end_date": "2020",
  "grade": "3.8",
  "description": "Focus on AI and Machine Learning",
  "skills": ["Python", "Machine Learning", "Data Structures"]
}
```

**Response:**
```json
{
  "message": "Education added successfully",
  "id": 1
}
```

#### Update Education
```http
PUT /api/profile/education/{id}/update/
PATCH /api/profile/education/{id}/update/
```

#### Delete Education
```http
DELETE /api/profile/education/{id}/delete/
```

---

### 7. Certificates

#### Add Certificate
```http
POST /api/profile/certificates/add/
```

**Request Body:**
```json
{
  "title": "AWS Certified Solutions Architect",
  "issuer": "Amazon Web Services",
  "date": "Feb 2023",
  "credential_id": "ABC123XYZ",
  "link": "https://aws.amazon.com/verify/ABC123XYZ"
}
```

**Response:**
```json
{
  "message": "Certificate added successfully",
  "id": 1
}
```

#### Update Certificate
```http
PUT /api/profile/certificates/{id}/update/
PATCH /api/profile/certificates/{id}/update/
```

#### Delete Certificate
```http
DELETE /api/profile/certificates/{id}/delete/
```

---

### 8. Projects

#### Add Project
```http
POST /api/profile/projects/add/
```

**Request Body:**
```json
{
  "title": "E-commerce Platform",
  "description": "Built a full-stack e-commerce platform with React and Django",
  "link": "https://github.com/johndoe/ecommerce",
  "technologies": ["React", "Django", "PostgreSQL", "Redis"]
}
```

**Response:**
```json
{
  "message": "Project added successfully",
  "id": 1
}
```

#### Update Project
```http
PUT /api/profile/projects/{id}/update/
PATCH /api/profile/projects/{id}/update/
```

#### Delete Project
```http
DELETE /api/profile/projects/{id}/delete/
```

---

### 9. Achievements

#### Add Achievement
```http
POST /api/profile/achievements/add/
```

**Request Body:**
```json
{
  "title": "Hackathon Winner",
  "description": "Won first place in the Stanford Hackathon 2022",
  "date": "Mar 2022"
}
```

**Response:**
```json
{
  "message": "Achievement added successfully",
  "id": 1
}
```

#### Update Achievement
```http
PUT /api/profile/achievements/{id}/update/
PATCH /api/profile/achievements/{id}/update/
```

#### Delete Achievement
```http
DELETE /api/profile/achievements/{id}/delete/
```

---

### 10. Responsibilities

#### Add Responsibility
```http
POST /api/profile/responsibilities/add/
```

**Request Body:**
```json
{
  "title": "President",
  "organization": "Computer Science Club",
  "description": "Led a team of 50 members...",
  "start_date": "Jan 2019",
  "end_date": "Dec 2020",
  "current": false
}
```

**Response:**
```json
{
  "message": "Responsibility added successfully",
  "id": 1
}
```

#### Update Responsibility
```http
PUT /api/profile/responsibilities/{id}/update/
PATCH /api/profile/responsibilities/{id}/update/
```

#### Delete Responsibility
```http
DELETE /api/profile/responsibilities/{id}/delete/
```

---

## Error Responses

All endpoints return error responses in this format:

```json
{
  "error": "Error message here"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not Found
- `500` - Internal Server Error

---

## Database Models

### UserProfile
```python
- user (OneToOne relation)
- phone
- location
- college
- about
- profile_image (ImageField)
- banner_image (ImageField)
- rank, total_points, streak, max_streak
- Social links (linkedin, github, leetcode, etc.)
```

### Resume
```python
- user (OneToOne relation)
- file (FileField)
- original_filename
- file_size
- uploaded_at, updated_at
```

### Experience
```python
- user (ForeignKey)
- role, company
- start_date, end_date
- current (boolean)
- description
```

### Education
```python
- user (ForeignKey)
- school, degree, field
- start_date, end_date
- grade, description
- skills (JSONField)
```

### Project
```python
- user (ForeignKey)
- title, description
- link
- technologies (JSONField)
```

### Certificate
```python
- user (ForeignKey)
- title, issuer, date
- credential_id, link
```

### Achievement
```python
- user (ForeignKey)
- title, description, date
```

### Skill
```python
- user (ForeignKey)
- name
```

### Responsibility
```python
- user (ForeignKey)
- title, organization
- description
- start_date, end_date
- current (boolean)
```

---

## Migration Commands

To apply the new models to your database:

```bash
# Navigate to backend directory
cd backend/django-auth-project-main

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser (if needed)
python manage.py createsuperuser
```

---

## Dependencies

Ensure these packages are installed:

```
Django>=4.2
djangorestframework
django-cors-headers
Pillow  # Required for ImageField
python-environ
```

Install with:
```bash
pip install Pillow
```

---

## Frontend Integration

The frontend `profileService.js` is already configured to call these endpoints:

- `POST /api/profile/avatar/` - Avatar upload
- `POST /api/profile/banner/` - Banner upload
- `POST /api/profile/resume/` - Resume upload
- `DELETE /api/profile/resume/delete/` - Delete resume
- `PATCH /api/profile/social-links/` - Update social links
- `POST /api/profile/skills/add/` - Add skill
- `POST /api/profile/skills/remove/` - Remove skill

All CRUD operations for education, experience, projects, certificates, achievements, and responsibilities are ready to be integrated.

---

## Testing

You can test the endpoints using:

1. **Django Admin Panel**: `http://localhost:8000/admin/`
2. **Postman/Thunder Client**: Import the endpoints and test
3. **Frontend Application**: Use the React app with profileService.js

---

## Notes

- All file uploads automatically delete old files when replaced
- Image validation happens both client-side and server-side
- Resume is OneToOne (one per user), can be replaced or deleted
- All other sections support multiple entries per user
- Timestamps are automatically managed by Django
- CORS is enabled for `http://localhost:5173`

---

## File Storage

Files are stored in:
```
backend/django-auth-project-main/media/
├── avatars/
├── banners/
└── resumes/
```

Make sure the `media/` directory has write permissions.
