/**
 * StreakTracker Component - Usage Examples
 * 
 * This file demonstrates how to use the StreakTracker component
 * in your application with various data scenarios.
 */

import React from 'react';
import StreakTracker from './components/StreakTracker';

// ============================================================================
// EXAMPLE 1: Basic Usage with Sample Data
// ============================================================================
export const BasicStreakExample = () => {
  // Sample data with some completed dates
  const sampleData = {
    currentStreak: 7,
    maxStreak: 21,
    totalDays: 45,
    lastVisited: new Date().toISOString(),
    completedDates: [
      '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', 
      '2026-01-06', '2026-01-07', '2026-01-08', '2026-01-09', '2026-01-10',
      '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19',
      '2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05',
      '2026-03-06', '2026-03-07', '2026-03-08', '2026-03-09', '2026-03-10',
      '2026-04-10', '2026-04-11', '2026-04-12', '2026-04-13', '2026-04-14',
      '2026-05-20', '2026-05-21', '2026-05-22', '2026-05-23', '2026-05-24',
      '2026-06-01', '2026-06-02', '2026-06-03', '2026-06-04', '2026-06-05',
      '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19'
    ]
  };

  return <StreakTracker streakData={sampleData} />;
};

// ============================================================================
// EXAMPLE 2: Empty State (No Activity)
// ============================================================================
export const EmptyStreakExample = () => {
  const emptyData = {
    currentStreak: 0,
    maxStreak: 0,
    totalDays: 0,
    lastVisited: null,
    completedDates: []
  };

  return <StreakTracker streakData={emptyData} />;
};

// ============================================================================
// EXAMPLE 3: Integration with API Call
// ============================================================================
import { useEffect, useState } from 'react';

export const APIIntegratedStreakTracker = () => {
  const [streakData, setStreakData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStreakData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8000/api/streak/get-stats/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) throw new Error('Failed to fetch streak data');

        const data = await response.json();
        setStreakData({
          currentStreak: data.current_streak || 0,
          maxStreak: data.longest_streak || 0,
          totalDays: data.total_days_visited || 0,
          lastVisited: data.last_visited || null,
          completedDates: data.visited_dates || []
        });
      } catch (err) {
        setError(err.message);
        console.error('Error fetching streak data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStreakData();
  }, []);

  if (loading) return <div>Loading streak data...</div>;
  if (error) return <div>Error: {error}</div>;

  return <StreakTracker streakData={streakData} />;
};

// ============================================================================
// EXAMPLE 4: Full Featured Dashboard Integration
// ============================================================================
export const DashboardWithStreak = () => {
  const [streakData, setStreakData] = useState({
    currentStreak: 12,
    maxStreak: 30,
    totalDays: 89,
    lastVisited: new Date().toISOString(),
    completedDates: generateMockCompletedDates()
  });

  function generateMockCompletedDates() {
    const dates = [];
    const today = new Date();
    
    // Generate random dates for demo
    for (let i = 0; i < 120; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - Math.floor(Math.random() * 365));
      
      // Only include dates from 2026
      if (date.getFullYear() === 2026) {
        const dateStr = date.toISOString().split('T')[0];
        if (!dates.includes(dateStr)) {
          dates.push(dateStr);
        }
      }
    }
    return dates;
  }

  return (
    <div style={{ 
      display: 'grid', 
      gap: '2rem',
      padding: '2rem',
      background: 'linear-gradient(135deg, #0f1419 0%, #1a1f2e 100%)',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#f0f6ff' }}>Student Dashboard</h1>
      
      {/* Main Streak Tracker */}
      <StreakTracker streakData={streakData} />

      {/* Other dashboard sections... */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.05)',
        padding: '2rem',
        borderRadius: '12px',
        color: '#a8b5c9'
      }}>
        <p>Additional dashboard content goes here...</p>
      </div>
    </div>
  );
};

// ============================================================================
// EXAMPLE 5: Real-Time Streak Tracker with WebSocket
// ============================================================================
export const RealtimeStreakTracker = () => {
  const [streakData, setStreakData] = useState({
    currentStreak: 5,
    maxStreak: 15,
    totalDays: 32,
    lastVisited: null,
    completedDates: []
  });

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const ws = new WebSocket('ws://localhost:8000/ws/streak/');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStreakData(prev => ({
        ...prev,
        currentStreak: data.current_streak || prev.currentStreak,
        maxStreak: data.longest_streak || prev.maxStreak,
        totalDays: data.total_days || prev.totalDays,
        lastVisited: data.last_visited || prev.lastVisited,
        completedDates: data.completed_dates || prev.completedDates
      }));
    };

    return () => ws.close();
  }, []);

  return <StreakTracker streakData={streakData} />;
};

// ============================================================================
// EXPORT DEFAULT - Use this in your pages
// ============================================================================
export default APIIntegratedStreakTracker;

/**
 * ============================================================================
 * DATA STRUCTURE REFERENCE
 * ============================================================================
 * 
 * The StreakTracker component expects data in the following format:
 * 
 * {
 *   currentStreak: number,          // Current consecutive days
 *   maxStreak: number,              // Longest streak achieved
 *   totalDays: number,              // Total days completed
 *   lastVisited: string | null,     // ISO date string of last activity
 *   completedDates: string[]        // Array of dates in 'YYYY-MM-DD' format
 * }
 * 
 * Example completed dates array:
 * [
 *   '2026-01-01',
 *   '2026-01-02',
 *   '2026-01-03',
 *   '2026-02-15',
 *   '2026-03-20'
 * ]
 * 
 * ============================================================================
 */

/**
 * ============================================================================
 * STYLING CUSTOMIZATION
 * ============================================================================
 * 
 * The component uses CSS custom properties that can be overridden:
 * 
 * Override in your CSS:
 * 
 * .streak-tracker {
 *   --primary-color: #ff6b6b;      // Main accent color
 *   --success-color: #27ae60;      // Success/completion color
 *   --bg-primary: #0f1419;         // Primary background
 *   --bg-secondary: #1a1f2e;       // Secondary background
 *   --text-primary: #f0f6ff;       // Primary text
 *   --text-secondary: #a8b5c9;     // Secondary text
 * }
 * 
 * ============================================================================
 */

/**
 * ============================================================================
 * FEATURES
 * ============================================================================
 * 
 * ✓ Dark theme with professional minimal design
 * ✓ Metric cards showing Current Streak, Max Streak, Total Days
 * ✓ Full year calendar (Jan 2026 - Dec 2026)
 * ✓ 12 month grid layout with proper spacing
 * ✓ Completed days highlighted with gradient colors
 * ✓ Streak continuity visualization with connected blocks
 * ✓ Interactive tooltips on hover
 * ✓ Responsive design (desktop, tablet, mobile)
 * ✓ Smooth animations and transitions
 * ✓ Statistics footer with completion rate
 * ✓ Legend showing completed vs. no activity
 * ✓ Accessible markup and keyboard navigation support
 * 
 * ============================================================================
 */
