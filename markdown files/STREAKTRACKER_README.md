# StreakTracker Component Documentation

## Overview

The **StreakTracker** is a modern, professional streak tracking UI component with a dark theme, minimal design, and responsive layout. It displays user streak statistics and a full-year calendar view showing completion patterns.

---

## Features

✓ **Dark Theme Dashboard** - Modern professional appearance with gradient backgrounds  
✓ **Metric Cards** - Bold display of Current Streak, Max Streak, and Total Days  
✓ **Full Year Calendar** - All 12 months (JAN 2026 - DEC 2026) in grid layout  
✓ **Streak Visualization** - Connected blocks showing streak continuity  
✓ **Interactive Tooltips** - Hover information for each day  
✓ **Responsive Design** - Optimized for desktop, tablet, and mobile  
✓ **Smooth Animations** - Professional transitions and slide-ins  
✓ **Clean Typography** - Sharp borders, subtle shadows, minimal aesthetic  
✓ **Statistics Footer** - Completion rate and last activity tracking  

---

## Installation

### 1. Copy Files to Your Project

Copy these files to your `src/components/` directory:
- `StreakTracker.jsx` - Main component
- `StreakTracker.css` - Styling

### 2. Import Dependencies

The component uses these libraries (should already be in your project):
```json
{
  "react": "^17.0.0 or higher",
  "lucide-react": "^0.263.1"
}
```

If `lucide-react` is not installed:
```bash
npm install lucide-react
```

---

## Usage

### Basic Import

```jsx
import StreakTracker from './components/StreakTracker';

export default function MyPage() {
  return <StreakTracker />;
}
```

### With Data

```jsx
import StreakTracker from './components/StreakTracker';

export default function MyPage() {
  const streakData = {
    currentStreak: 7,
    maxStreak: 21,
    totalDays: 45,
    lastVisited: new Date().toISOString(),
    completedDates: [
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      // ... more dates
    ]
  };

  return <StreakTracker streakData={streakData} />;
}
```

---

## Props

### `streakData` (Object)

Optional. Provides streak statistics and completion data.

| Property | Type | Description | Default |
|---|---|---|---|
| `currentStreak` | number | Current consecutive days | 0 |
| `maxStreak` | number | Longest streak achieved | 0 |
| `totalDays` | number | Total days completed | 0 |
| `lastVisited` | string \| null | ISO date string of last activity | null |
| `completedDates` | string[] | Array of completed dates in 'YYYY-MM-DD' format | [] |

### Data Example

```jsx
const streakData = {
  currentStreak: 12,           // Days in current streak
  maxStreak: 30,               // Best streak ever
  totalDays: 89,               // Total completed days
  lastVisited: '2026-02-18T10:30:00Z',  // Last activity
  completedDates: [
    '2026-01-01',
    '2026-01-02',
    '2026-01-03',
    '2026-01-04',
    '2026-01-05',
    '2026-02-15',
    '2026-02-16',
    '2026-02-17',
    // ... more dates in 'YYYY-MM-DD' format
  ]
};
```

---

## Integration Examples

### 1. Fetch from API

```jsx
import { useState, useEffect } from 'react';
import StreakTracker from './components/StreakTracker';

export default function StreakPage() {
  const [streakData, setStreakData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStreakData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(
          'http://localhost:8000/api/streak/get-stats/',
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const data = await response.json();
        setStreakData({
          currentStreak: data.current_streak,
          maxStreak: data.longest_streak,
          totalDays: data.total_days_visited,
          lastVisited: data.last_visited,
          completedDates: data.visited_dates
        });
      } catch (error) {
        console.error('Error fetching streak data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStreakData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return <StreakTracker streakData={streakData} />;
}
```

### 2. Real-Time Updates with WebSocket

```jsx
import { useEffect, useState } from 'react';
import StreakTracker from './components/StreakTracker';

export default function RealtimeStreak() {
  const [streakData, setStreakData] = useState({
    currentStreak: 0,
    maxStreak: 0,
    totalDays: 0,
    lastVisited: null,
    completedDates: []
  });

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/streak/');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStreakData({
        currentStreak: data.current_streak,
        maxStreak: data.longest_streak,
        totalDays: data.total_days,
        lastVisited: data.last_visited,
        completedDates: data.completed_dates
      });
    };

    return () => ws.close();
  }, []);

  return <StreakTracker streakData={streakData} />;
}
```

### 3. Dashboard Integration

```jsx
import StreakTracker from './components/StreakTracker';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [streakData, setStreakData] = useState(null);

  useEffect(() => {
    // Fetch user streak data
    fetchStreakData();
  }, []);

  const fetchStreakData = async () => {
    // Your API call here
  };

  return (
    <div className="dashboard">
      <h1>Learning Dashboard</h1>
      
      {streakData && <StreakTracker streakData={streakData} />}
      
      {/* Other dashboard components */}
    </div>
  );
}
```

---

## Styling

### Color Scheme

The component uses a dark theme with these colors:

| Element | Color | Hex |
|---|---|---|
| Background | Dark Blue-Gray | `#0f1419` |
| Cards | Darker Blue | `#1a1f2e` |
| Text Primary | Light Blue | `#f0f6ff` |
| Text Secondary | Muted Blue | `#a8b5c9` |
| Current Streak | Red | `#ff6b6b` |
| Max Streak | Orange | `#ffa502` |
| Total Days | Green | `#27ae60` |
| Accent | Red-Pink Gradient | `#ff6b6b → #ff4757` |

### Custom Styling

Override colors in your CSS:

```css
.streak-tracker {
  --primary-color: #ff6b6b;
  --success-color: #27ae60;
  --bg-primary: #0f1419;
  --bg-secondary: #1a1f2e;
  --text-primary: #f0f6ff;
  --text-secondary: #a8b5c9;
}
```

### Responsive Breakpoints

- **Desktop:** 1200px and above (full layout)
- **Tablet:** 768px - 1199px (medium layout)
- **Mobile:** 480px - 767px (compact layout)
- **Small Mobile:** Below 480px (minimal layout)

---

## Component Structure

```
StreakTracker (Main Container)
├── streak-header
│   ├── tracker-title (with Flame icon)
│   └── tracker-subtitle
├── metrics-container
│   ├── metric-card (Current Streak)
│   ├── metric-card (Max Streak)
│   └── metric-card (Total Days)
├── calendar-header
│   ├── Calendar Icon
│   ├── Year Overview Title
│   └── Legend (Completed/No Activity)
├── year-calendar
│   └── month-card × 12 (Jan - Dec)
│       └── calendar-grid (7×6 grid)
│           └── day × 28-31 (individual days)
└── stats-footer
    ├── Last Activity
    ├── Divider
    └── Completion Rate
```

---

## Accessibility

The component includes:
- Semantic HTML structure
- ARIA-friendly labels
- Keyboard navigation support
- Hover states for interactive elements
- High contrast colors for readability
- Responsive design for all screen sizes

---

## Performance Considerations

- Component uses React hooks for state management
- CSS animations use GPU acceleration
- Tooltips only render on hover
- Calendar grid uses efficient CSS Grid layout
- No unnecessary re-renders

---

## Browser Support

| Browser | Support |
|---|---|
| Chrome | ✓ Latest versions |
| Firefox | ✓ Latest versions |
| Safari | ✓ Latest versions |
| Edge | ✓ Latest versions |
| IE 11 | ✗ Not supported |

---

## Customization Examples

### Change Color Scheme

```jsx
// In your CSS file
.streak-tracker {
  --primary-color: #6366f1; /* Indigo */
  --success-color: #10b981; /* Emerald */
}
```

### Adjust Card Sizes

```css
.metric-card {
  padding: 2rem; /* Increase from 1.75rem */
}

.metric-value {
  font-size: 2.5rem; /* Increase from 2.25rem */
}
```

### Modify Grid Columns

```css
.year-calendar {
  grid-template-columns: repeat(6, 1fr); /* 6 months per row */
  gap: 2rem; /* Larger gap */
}
```

---

## Troubleshooting

### Icons Not Showing

Make sure `lucide-react` is installed:
```bash
npm install lucide-react
```

### Styles Not Applying

Ensure `StreakTracker.css` is in the same directory as `StreakTracker.jsx` and imported correctly.

### No Data Displaying

Check that `completedDates` array uses correct format: `'YYYY-MM-DD'`

### Calendar Not Showing Dates

Verify all dates are in 2026 format. Dates outside 2026 won't display.

---

## API Integration Guide

### Backend Expected Response

```json
{
  "current_streak": 7,
  "longest_streak": 21,
  "total_days_visited": 45,
  "last_visited": "2026-02-18T10:30:00Z",
  "visited_dates": [
    "2026-01-01",
    "2026-01-02",
    "2026-01-03"
  ]
}
```

### Data Mapping

```jsx
const mappedData = {
  currentStreak: response.current_streak,
  maxStreak: response.longest_streak,
  totalDays: response.total_days_visited,
  lastVisited: response.last_visited,
  completedDates: response.visited_dates
};
```

---

## Related Components

- `StreakCalendar.jsx` - Monthly streak calendar
- `YearCalendar.jsx` - Basic year calendar
- `StatCard.jsx` - Individual metric card

---

## License

This component is part of the SkillHire platform. All rights reserved.

---

## Support

For issues or questions, please contact the development team or create an issue in the project repository.

---

## Version History

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | 2026-02-18 | Initial release |

