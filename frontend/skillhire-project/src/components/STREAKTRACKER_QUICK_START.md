# StreakTracker - Quick Integration Guide

## ✓ What You Have

Three files have been created in `src/components/`:
1. **StreakTracker.jsx** - React component
2. **StreakTracker.css** - Dark theme styling
3. **StreakTracker.example.jsx** - Usage examples
4. **STREAKTRACKER_README.md** - Full documentation

---

## 🚀 Quick Start (2 Minutes)

### Step 1: Basic Import

In any page where you want to show streak tracking:

```jsx
import StreakTracker from './components/StreakTracker';

export default function ProfilePage() {
  return (
    <div>
      <h1>My Profile</h1>
      <StreakTracker />
    </div>
  );
}
```

That's it! The component will show with default empty data.

---

## 📊 With Real Data (5 Minutes)

### Step 2: Add Sample Data

```jsx
import StreakTracker from './components/StreakTracker';

export default function ProfilePage() {
  const streakData = {
    currentStreak: 7,
    maxStreak: 21,
    totalDays: 45,
    lastVisited: new Date().toISOString(),
    completedDates: [
      '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05',
      '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19',
      // Add more dates...
    ]
  };

  return <StreakTracker streakData={streakData} />;
}
```

---

## 🔌 Connect to Your API

### Step 3: Fetch from Backend

```jsx
import { useEffect, useState } from 'react';
import StreakTracker from './components/StreakTracker';

export default function ProfilePage() {
  const [streakData, setStreakData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStreak = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:8000/api/streak/get-stats/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        setStreakData({
          currentStreak: data.current_streak,
          maxStreak: data.longest_streak,
          totalDays: data.total_days_visited,
          lastVisited: data.last_visited,
          completedDates: data.visited_dates
        });
      } catch (error) {
        console.error('Error fetching streak:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStreak();
  }, []);

  if (loading) return <div className="loading">Loading streaks...</div>;

  return <StreakTracker streakData={streakData} />;
}
```

---

## 🎨 Features at a Glance

### Metric Cards (Top Section)
- **Current Streak** - Red card with flame icon showing consecutive days
- **Max Streak** - Orange card with trophy icon showing best streak
- **Total Days** - Green card with target icon showing total completed days

### Year Calendar (Main Section)
- **12 Months** - Full year view JAN 2026 - DEC 2026
- **Day Grid** - 7×6 grid per month showing completed days
- **Colors** - Red gradient for completed, gray for no activity
- **Interactive** - Hover to see date information

### Footer Stats
- **Last Activity** - When user last visited
- **Completion Rate** - Percentage of year completed

---

## 🎯 Data Format Reference

Your API must return data in this format:

```json
{
  "current_streak": 7,
  "longest_streak": 21,
  "total_days_visited": 45,
  "last_visited": "2026-02-18T10:30:00Z",
  "visited_dates": [
    "2026-01-01",
    "2026-01-02",
    "2026-01-03",
    "2026-02-15"
  ]
}
```

**Important:** Dates must be in `YYYY-MM-DD` format!

---

## 💅 Styling

### Default Theme
Dark blue-gray background with red accents. No CSS changes needed!

### Custom Colors

Edit **StreakTracker.css**:

```css
/* Change primary accent color */
.metric-card.current-streak {
  border-left: 3px solid #YOUR_COLOR;
}

/* Change background */
.streak-tracker {
  background: linear-gradient(135deg, #YOUR_BG_1 0%, #YOUR_BG_2 100%);
}
```

---

## 📱 Responsive Layouts

The component automatically adapts:
- **Desktop** (1200px+) - 3-column metrics, 4 months per row
- **Tablet** (768px) - 1 column metrics, 3 months per row
- **Mobile** (480px) - Stacked layout, 2 months per row
- **Small** (<480px) - Full-width, 1 month per row

No extra work needed!

---

## ✨ What You Can Customize

### Easy Changes
- Metric card colors (edit CSS)
- Calendar background (edit CSS)
- Text content (edit JSX if needed)
- Data format (map your API response)

### Advanced
- Add click handlers to days
- Add real-time updates with WebSocket
- Add filtering by month
- Add export functionality

---

## 🧪 Test It Out

### Just Show the UI (No Data Connection)

```jsx
<StreakTracker />
```

### With Sample Data

```jsx
<StreakTracker streakData={{
  currentStreak: 15,
  maxStreak: 30,
  totalDays: 100,
  lastVisited: new Date().toISOString(),
  completedDates: Array.from({ length: 60 }, (_, i) => {
    const date = new Date(2026, 0, 1);
    date.setDate(date.getDate() + Math.floor(Math.random() * 365));
    return date.toISOString().split('T')[0];
  })
}} />
```

---

## 🐛 Common Issues & Fixes

### Icons not showing?
```bash
npm install lucide-react
```

### Dates not displaying?
Ensure format is `'YYYY-MM-DD'`, not variations

### Colors look wrong?
Check that CSS file is imported in component

### Layout broken on mobile?
Check responsive CSS - it should auto-adjust

---

## 📌 Where to Add in Your App

### Option 1: Profile Page
```
src/pages/Profile/
  ├── Profile.jsx      → Add <StreakTracker />
  └── Profile.css
```

### Option 2: Dashboard
```
src/pages/Dashboard/
  ├── Dashboard.jsx    → Add <StreakTracker />
  └── Dashboard.css
```

### Option 3: New Streaks Page
```
src/pages/Streaks/
  ├── Streaks.jsx      → Create new page with <StreakTracker />
  └── Routes.jsx       → Add route /streaks
```

---

## 🔄 Real-Time Updates Example

```jsx
import { useEffect, useState } from 'react';
import StreakTracker from './components/StreakTracker';

export default function LiveStreakPage() {
  const [streakData, setStreakData] = useState(null);

  useEffect(() => {
    // Fetch initial data
    fetchData();

    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    const response = await fetch('/api/streak/get-stats/');
    const data = await response.json();
    setStreakData({
      currentStreak: data.current_streak,
      maxStreak: data.longest_streak,
      totalDays: data.total_days_visited,
      lastVisited: data.last_visited,
      completedDates: data.visited_dates
    });
  };

  return streakData ? <StreakTracker streakData={streakData} /> : <div>Loading...</div>;
}
```

---

## 📚 Component Props

```jsx
<StreakTracker 
  streakData={{
    currentStreak: number,      // Required: Current streak count
    maxStreak: number,          // Required: Best streak
    totalDays: number,          // Required: Total days completed
    lastVisited: string|null,   // Optional: ISO date string
    completedDates: string[]    // Required: Array of 'YYYY-MM-DD' dates
  }}
/>
```

---

## 🚀 Next Steps

1. ✅ Copy the files to `src/components/`
2. ✅ Import the component in your page
3. ✅ Connect to your API endpoint
4. ✅ Test with sample data
5. ✅ Deploy!

---

## 💡 Pro Tips

- Use `useCallback` to memoize data fetching
- Add error boundaries for API failures
- Show loading skeleton while fetching
- Cache streak data for performance
- Update in real-time for better UX

---

## 📞 Need Help?

See **STREAKTRACKER_README.md** for full documentation including:
- Feature list
- Detailed props
- Multiple integration patterns
- Browser support
- Troubleshooting guide

---

**Status:** ✅ Ready to Use  
**Last Updated:** 2026-02-18  
**Version:** 1.0.0

