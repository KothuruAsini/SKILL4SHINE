# Backend-Frontend Integration Guide

Complete guide to integrate the Streak Tracking API backend with your React frontend.

## 📋 Table of Contents

1. [Connection Setup](#connection-setup)
2. [API Client Setup](#api-client-setup)
3. [React Integration Examples](#react-integration-examples)
4. [Data Mapping](#data-mapping)
5. [Error Handling](#error-handling)
6. [Testing](#testing)

---

## 🔌 Connection Setup

### Step 1: Configure Base URL

In your React project, create an API configuration file:

**`src/api/config.js`:**
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';

export const STREAK_API = {
  BASE_URL: `${API_BASE_URL}/streak`,
  ENDPOINTS: {
    // Activity
    MARK_ACTIVITY: (userId) => `/${userId}/mark-activity`,
    CHECK_IN: (userId) => `/${userId}/check-in`,
    DELETE_ACTIVITY: (userId) => `/${userId}/activity`,

    // Stats
    STATS: (userId) => `/${userId}/stats`,
    CURRENT_STREAK: (userId) => `/${userId}/current-streak`,
    LAST_ACTIVITY: (userId) => `/${userId}/last-activity`,

    // Calendar
    CALENDAR_MONTH: (userId) => `/${userId}/calendar/month`,
    CALENDAR_YEAR: (userId) => `/${userId}/calendar/year`,
    HAS_ACTIVITY: (userId) => `/${userId}/has-activity`,
    ACTIVITY_RANGE: (userId) => `/${userId}/activity-range`,

    // Bulk
    BULK_IMPORT: (userId) => `/${userId}/bulk-import`,
    RECALCULATE: (userId) => `/${userId}/recalculate`,

    // Public
    LEADERBOARD: '/leaderboard',
    BREAKING_STREAKS: '/breaking-streaks',
    HEALTH: '/health'
  }
};

export default API_BASE_URL;
```

### Step 2: Set Environment Variables

**`.env`:**
```env
REACT_APP_API_URL=http://localhost:8001/api
REACT_APP_JWT_TOKEN=your_token_here
```

### Step 3: Verify Connection

```bash
# In browser console
fetch('http://localhost:8001/api/streak/health')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## 🔗 API Client Setup

Create an Axios client for clean API calls:

**`src/api/client.js`:**
```javascript
import axios from 'axios';
import { STREAK_API } from './config';

const client = axios.create({
  baseURL: STREAK_API.BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - add token if available
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message;
    console.error('API Error:', message);
    throw error;
  }
);

export default client;
```

---

## ⚛️ React Integration Examples

### Example 1: Custom Hook for Streak Stats

**`src/hooks/useStreakStats.js`:**
```javascript
import { useEffect, useState } from 'react';
import client from '../api/client';
import { STREAK_API } from '../api/config';

export function useStreakStats(userId) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const endpoint = STREAK_API.ENDPOINTS.STATS(userId);
        const response = await client.get(endpoint);
        setStats(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchStats();
    }
  }, [userId]);

  const refresh = async () => {
    try {
      const endpoint = STREAK_API.ENDPOINTS.STATS(userId);
      const response = await client.get(endpoint);
      setStats(response.data);
    } catch (err) {
      setError(err.message);
    }
  };

  return { stats, loading, error, refresh };
}
```

### Example 2: Check-in Component

**`src/components/CheckInButton.jsx`:**
```javascript
import React, { useState } from 'react';
import client from '../api/client';
import { STREAK_API } from '../api/config';

export function CheckInButton({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      const endpoint = STREAK_API.ENDPOINTS.CHECK_IN(userId);
      const response = await client.post(endpoint, {
        activityType: 'interview',
        description: 'Daily check-in'
      });

      setMessage('✅ Check-in successful!');
      onSuccess?.(response.data);

      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button 
        onClick={handleCheckIn} 
        disabled={loading}
        className="check-in-btn"
      >
        {loading ? '⏳ Checking in...' : '✅ Check In Today'}
      </button>
      {message && <p className="message">{message}</p>}
    </div>
  );
}
```

### Example 3: Calendar Component Integration

**`src/components/StreakCalendar.jsx`:**
```javascript
import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { STREAK_API } from '../api/config';

export function StreakCalendar({ userId, month, year }) {
  const [calendar, setCalendar] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const endpoint = STREAK_API.ENDPOINTS.CALENDAR_MONTH(userId);
        const response = await client.get(endpoint, {
          params: { year, month }
        });
        setCalendar(response.data);
      } catch (error) {
        console.error('Failed to fetch calendar:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCalendar();
  }, [userId, month, year]);

  if (loading) return <div>Loading calendar...</div>;
  if (!calendar) return <div>No data available</div>;

  return (
    <div className="calendar">
      <h3>{calendar.month}/{calendar.year}</h3>
      <div className="calendar-grid">
        {Array.from({ length: calendar.totalDaysInMonth }, (_, i) => {
          const day = i + 1;
          const isActive = calendar.activeDays.includes(day);
          return (
            <div
              key={day}
              className={`day ${isActive ? 'active' : ''}`}
            >
              {day}
            </div>
          );
        })}
      </div>
      <p>Active days: {calendar.activityCount}/{calendar.totalDaysInMonth}</p>
    </div>
  );
}
```

### Example 4: Full Stats Display

**`src/pages/StreakPage.jsx`:**
```javascript
import React from 'react';
import { useStreakStats } from '../hooks/useStreakStats';
import { CheckInButton } from '../components/CheckInButton';
import { StreakCalendar } from '../components/StreakCalendar';

export default function StreakPage() {
  const userId = localStorage.getItem('userId'); // Get from auth
  const { stats, loading, error, refresh } = useStreakStats(userId);

  if (loading) return <div className="loading">Loading streak data...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!stats) return <div>No streak data yet</div>;

  return (
    <div className="streak-page">
      <h1>My Streaks</h1>

      {/* Stats Display */}
      <div className="stats-cards">
        <div className="card">
          <h3>Current Streak</h3>
          <p className="big-number">{stats.currentStreak}</p>
          <p>days</p>
        </div>
        <div className="card">
          <h3>Max Streak</h3>
          <p className="big-number">{stats.maxStreak}</p>
          <p>days</p>
        </div>
        <div className="card">
          <h3>Total Days</h3>
          <p className="big-number">{stats.totalDaysCompleted}</p>
          <p>completed</p>
        </div>
      </div>

      {/* Check-in Button */}
      <CheckInButton userId={userId} onSuccess={refresh} />

      {/* Calendar View */}
      <div className="calendar-section">
        <StreakCalendar userId={userId} month={2} year={2026} />
      </div>
    </div>
  );
}
```

---

## 🔄 Data Mapping

### API Response to Component Props

```javascript
// From API
{
  "success": true,
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "currentStreak": 7,
    "maxStreak": 21,
    "totalDaysCompleted": 45,
    "lastActivityDate": "2026-02-18T00:00:00.000Z",
    "consistencyPercentage": 12
  }
}

// To Component
<StreakStats
  currentStreak={data.currentStreak}
  maxStreak={data.maxStreak}
  totalDays={data.totalDaysCompleted}
  lastActivity={new Date(data.lastActivityDate).toLocaleDateString()}
  consistency={data.consistencyPercentage}
/>
```

### Date Format Conversions

```javascript
// Backend ISO format
"2026-02-18T00:00:00.000Z"

// Convert to display format
const date = new Date("2026-02-18T00:00:00.000Z");
date.toLocaleDateString() // "2/18/2026"
date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) // "February 18"

// Send to backend in ISO format
const todayStr = new Date().toISOString().split('T')[0]; // "2026-02-18"
```

---

## 🚨 Error Handling

### Global Error Handler

**`src/api/errorHandler.js`:**
```javascript
export class APIError extends Error {
  constructor(message, statusCode, originalError) {
    super(message);
    this.statusCode = statusCode;
    this.originalError = originalError;
  }
}

export function handleAPIError(error) {
  if (error.response) {
    // Server responded with error
    return new APIError(
      error.response.data.message || 'API Error',
      error.response.status,
      error
    );
  } else if (error.request) {
    // Request made but no response
    return new APIError('No response from server', 0, error);
  } else {
    // Error in request setup
    return new APIError('Request failed: ' + error.message, 0, error);
  }
}
```

### Error Boundary

**`src/components/ErrorBoundary.jsx`:**
```javascript
import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-message">
          <h2>⚠️ Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## 🧪 Testing

### Mock API for Testing

**`src/__mocks__/api.js`:**
```javascript
export const mockStreakStats = {
  success: true,
  data: {
    userId: 'test-user-123',
    currentStreak: 7,
    maxStreak: 21,
    totalDaysCompleted: 45,
    lastActivityDate: '2026-02-18T00:00:00.000Z',
    consistencyPercentage: 12
  }
};

export const mockCalendar = {
  success: true,
  data: {
    year: 2026,
    month: 2,
    totalDaysInMonth: 28,
    activeDays: [1, 2, 3, 4, 5, 6, 7, 15, 16, 17, 18, 19],
    activityCount: 12
  }
};
```

### Component Test

**`src/components/__tests__/CheckInButton.test.js`:**
```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import { CheckInButton } from '../CheckInButton';
import client from '../../api/client';

jest.mock('../../api/client');

describe('CheckInButton', () => {
  it('should check in successfully', async () => {
    client.post.mockResolvedValue({
      data: {
        success: true,
        data: { currentStreak: 1 }
      }
    });

    render(<CheckInButton userId="test-123" />);
    const button = screen.getByText('✅ Check In Today');

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('✅ Check-in successful!')).toBeInTheDocument();
    });
  });

  it('should handle errors', async () => {
    client.post.mockRejectedValue(new Error('Network error'));

    render(<CheckInButton userId="test-123" />);
    const button = screen.getByText('✅ Check In Today');

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Error/)).toBeInTheDocument();
    });
  });
});
```

---

## 📡 Real-time Updates (Optional)

### WebSocket Integration

```javascript
// src/hooks/useStreakWSUpdates.js
import { useEffect, useState } from 'react';

export function useStreakWSUpdates(userId) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const ws = new WebSocket(
      `ws://localhost:8001/ws/streak/${userId}`
    );

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStats(data);
    };

    return () => ws.close();
  }, [userId]);

  return stats;
}
```

---

## 🚀 Deployment Integration

### Production Build

Update API URL in production:

**`.env.production`:**
```env
REACT_APP_API_URL=https://api.skillhire.dev/api
```

### Docker Compose

**`docker-compose.yml`:**
```yaml
version: '3'
services:
  frontend:
    build: ./frontend/skillhire-project
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://backend:8001/api
    depends_on:
      - backend

  backend:
    build: ./backend/streak-tracking-api
    ports:
      - "8001:8001"
    environment:
      MONGODB_URI: mongodb://mongo:27017/streak_tracking
    depends_on:
      - mongo

  mongo:
    image: mongo:5
    ports:
      - "27017:27017"
```

---

## 📋 Checklist

- [ ] Backend running on port 8001
- [ ] Frontend running on port 3000
- [ ] API client configured with correct base URL
- [ ] Authentication tokens being passed correctly
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] API calls working in browser console
- [ ] Data displaying correctly in components
- [ ] Tests passing
- [ ] Ready for deployment

---

## 🆘 Common Issues

### CORS Error

**Problem:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
```javascript
// In backend server.js - already included!
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### 404 Errors

**Problem:** `Cannot reach API endpoint`

**Solution:**
- Check backend is running: `npm run dev`
- Verify API URL in `.env`
- Check endpoint path spelling
- Use `/api/streak` not just `/streak`

### 401 Unauthorized

**Problem:** `Authentication failed`

**Solution:**
- Add token to headers
- Use correct header format: `Authorization: Bearer <token>`
- Check token expiration

---

## 📚 Next Steps

1. ✅ Backend running locally
2. ✅ Frontend connected to backend
3. ✅ API calls working
4. 📖 Read full API documentation
5. 🧪 Write integration tests
6. 🚀 Deploy to production

---

**Status:** Ready for Integration  
**Last Updated:** February 18, 2026
