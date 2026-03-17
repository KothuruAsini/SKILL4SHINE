/**
 * StreakTracker Demo Page
 * 
 * This page demonstrates the StreakTracker component with realistic data.
 * Import this in your router to see the live demo:
 * 
 * Route: /streak-demo
 * Import: import StreakDemoPage from './pages/StreakDemoPage';
 */

import React, { useState, useEffect } from 'react';
import StreakTracker from '../components/StreakTracker';
import '../styles/StreakDemo.css';

/**
 * Generate mock streak data with consecutive days pattern
 */
function generateMockStreakData() {
  const completedDates = [];
  
  // January - Current streak (consecutive days)
  for (let i = 1; i <= 7; i++) {
    completedDates.push(`2026-01-${String(i).padStart(2, '0')}`);
  }
  
  // January - Gap
  // February - Broken streak
  for (let i = 15; i <= 19; i++) {
    completedDates.push(`2026-02-${String(i).padStart(2, '0')}`);
  }
  
  // March - Previous streak attempt
  for (let i = 1; i <= 10; i++) {
    completedDates.push(`2026-03-${String(i).padStart(2, '0')}`);
  }
  
  // April - Scattered days
  for (let i = 10; i <= 15; i++) {
    completedDates.push(`2026-04-${String(i).padStart(2, '0')}`);
  }
  
  // May - Another streak
  for (let i = 20; i <= 24; i++) {
    completedDates.push(`2026-05-${String(i).padStart(2, '0')}`);
  }
  
  // June - Regular activity
  for (let i = 1; i <= 5; i++) {
    completedDates.push(`2026-06-${String(i).padStart(2, '0')}`);
  }
  for (let i = 10; i <= 12; i++) {
    completedDates.push(`2026-06-${String(i).padStart(2, '0')}`);
  }
  for (let i = 20; i <= 22; i++) {
    completedDates.push(`2026-06-${String(i).padStart(2, '0')}`);
  }
  
  // July - Busy month
  for (let i = 1; i <= 20; i++) {
    if (i % 2 === 0) {
      completedDates.push(`2026-07-${String(i).padStart(2, '0')}`);
    }
  }
  
  // August
  for (let i = 5; i <= 15; i++) {
    completedDates.push(`2026-08-${String(i).padStart(2, '0')}`);
  }
  
  return completedDates;
}

/**
 * Main Demo Component
 */
export default function StreakDemoPage() {
  const [streakData, setStreakData] = useState({
    currentStreak: 7,
    maxStreak: 21,
    totalDays: 68,
    lastVisited: new Date().toISOString(),
    completedDates: generateMockStreakData()
  });

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('view');

  // Simulate streak update
  const handleAddDay = () => {
    setIsLoading(true);
    setTimeout(() => {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      
      if (!streakData.completedDates.includes(dateStr)) {
        setStreakData(prev => ({
          ...prev,
          currentStreak: prev.currentStreak + 1,
          totalDays: prev.totalDays + 1,
          lastVisited: new Date().toISOString(),
          completedDates: [...prev.completedDates, dateStr]
        }));
      }
      setIsLoading(false);
    }, 500);
  };

  // Reset data
  const handleReset = () => {
    setStreakData({
      currentStreak: 0,
      maxStreak: 0,
      totalDays: 0,
      lastVisited: null,
      completedDates: []
    });
  };

  // Reload demo data
  const handleReloadDemo = () => {
    setStreakData({
      currentStreak: 7,
      maxStreak: 21,
      totalDays: 68,
      lastVisited: new Date().toISOString(),
      completedDates: generateMockStreakData()
    });
  };

  return (
    <div className="streak-demo-page">
      {/* Header */}
      <div className="demo-header">
        <div className="demo-header-content">
          <h1>StreakTracker Component Demo</h1>
          <p>Modern dark-theme streak tracking UI with full-year calendar</p>
        </div>
      </div>

      {/* Control Panel */}
      <div className="demo-controls">
        <div className="control-tabs">
          <button
            className={`tab ${activeTab === 'view' ? 'active' : ''}`}
            onClick={() => setActiveTab('view')}
          >
            📊 View Component
          </button>
          <button
            className={`tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            ℹ️ Component Info
          </button>
          <button
            className={`tab ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            💻 Code Example
          </button>
        </div>

        <div className="control-buttons">
          <button
            className="btn btn-primary"
            onClick={handleAddDay}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Adding...' : '✅ Add Today'}
          </button>
          <button className="btn btn-secondary" onClick={handleReloadDemo}>
            🔄 Reload Demo
          </button>
          <button className="btn btn-danger" onClick={handleReset}>
            🗑️ Clear All
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="demo-content">
        {/* View Tab */}
        {activeTab === 'view' && (
          <div className="demo-section">
            <div className="demo-component-wrapper">
              <StreakTracker streakData={streakData} />
            </div>
          </div>
        )}

        {/* Info Tab */}
        {activeTab === 'info' && (
          <div className="demo-section">
            <div className="info-grid">
              {/* Current Stats */}
              <div className="info-card">
                <h3>📊 Current Statistics</h3>
                <div className="stat-item">
                  <span className="label">Current Streak:</span>
                  <span className="value">{streakData.currentStreak} days</span>
                </div>
                <div className="stat-item">
                  <span className="label">Max Streak:</span>
                  <span className="value">{streakData.maxStreak} days</span>
                </div>
                <div className="stat-item">
                  <span className="label">Total Days:</span>
                  <span className="value">{streakData.totalDays} days</span>
                </div>
                <div className="stat-item">
                  <span className="label">Completion Rate:</span>
                  <span className="value">{Math.round((streakData.totalDays / 365) * 100)}%</span>
                </div>
              </div>

              {/* Features */}
              <div className="info-card">
                <h3>✨ Key Features</h3>
                <ul className="feature-list">
                  <li>✓ Dark theme professional dashboard</li>
                  <li>✓ Metric cards with bold typography</li>
                  <li>✓ Full 12-month calendar grid</li>
                  <li>✓ Streak continuity visualization</li>
                  <li>✓ Interactive day tooltips</li>
                  <li>✓ Responsive mobile design</li>
                  <li>✓ Smooth animations</li>
                  <li>✓ Statistics footer</li>
                </ul>
              </div>

              {/* Data Format */}
              <div className="info-card">
                <h3>📋 Data Requirements</h3>
                <code className="code-block">
{`{
  currentStreak: number,
  maxStreak: number,
  totalDays: number,
  lastVisited: string|null,
  completedDates: string[]
}`}
                </code>
              </div>

              {/* Responsive Info */}
              <div className="info-card">
                <h3>📱 Responsive Design</h3>
                <ul className="feature-list">
                  <li>Desktop (1200px+): Full layout</li>
                  <li>Tablet (768px): Medium layout</li>
                  <li>Mobile (480px): Compact layout</li>
                  <li>Small (480px-): Minimal layout</li>
                </ul>
              </div>

              {/* Colors */}
              <div className="info-card">
                <h3>🎨 Color Scheme</h3>
                <div className="color-swatch active">
                  <div className="swatch" style={{background: '#ff6b6b'}}></div>
                  <span>Current Streak: #ff6b6b</span>
                </div>
                <div className="color-swatch">
                  <div className="swatch" style={{background: '#ffa502'}}></div>
                  <span>Max Streak: #ffa502</span>
                </div>
                <div className="color-swatch">
                  <div className="swatch" style={{background: '#27ae60'}}></div>
                  <span>Total Days: #27ae60</span>
                </div>
              </div>

              {/* Browser Support */}
              <div className="info-card">
                <h3>🌐 Browser Support</h3>
                <ul className="feature-list">
                  <li>✓ Chrome (Latest)</li>
                  <li>✓ Firefox (Latest)</li>
                  <li>✓ Safari (Latest)</li>
                  <li>✓ Edge (Latest)</li>
                  <li>✗ IE 11</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Code Tab */}
        {activeTab === 'code' && (
          <div className="demo-section">
            <div className="code-example">
              <h3>Quick Integration Example</h3>
              <pre><code>{`import StreakTracker from './components/StreakTracker';

export default function MyPage() {
  const streakData = {
    currentStreak: 7,
    maxStreak: 21,
    totalDays: 68,
    lastVisited: new Date().toISOString(),
    completedDates: [
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      // ... more dates
    ]
  };

  return <StreakTracker streakData={streakData} />;
}`}</code></pre>
            </div>

            <div className="code-example">
              <h3>API Integration Example</h3>
              <pre><code>{`import { useEffect, useState } from 'react';
import StreakTracker from './components/StreakTracker';

export default function StreakPage() {
  const [streakData, setStreakData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/streak/get-stats/', {
        headers: { 'Authorization': \`Bearer \${token}\` }
      });
      const data = await res.json();
      
      setStreakData({
        currentStreak: data.current_streak,
        maxStreak: data.longest_streak,
        totalDays: data.total_days_visited,
        lastVisited: data.last_visited,
        completedDates: data.visited_dates
      });
    };
    
    fetchData();
  }, []);

  return streakData ? <StreakTracker streakData={streakData} /> : null;
}`}</code></pre>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="demo-footer">
        <div className="footer-content">
          <h3>Documentation</h3>
          <p>
            📖 See <strong>STREAKTRACKER_README.md</strong> for complete documentation
          </p>
          <p>
            🚀 Check <strong>STREAKTRACKER_QUICK_START.md</strong> for quick integration guide
          </p>
        </div>
      </div>
    </div>
  );
}
