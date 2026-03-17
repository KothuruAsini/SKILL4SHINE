import React, { useState, useEffect } from 'react';
import { Flame, Trophy, Calendar as CalendarIcon, Target } from 'lucide-react';
import './StreakTracker.css';

const StreakTracker = ({ streakData = null }) => {
  const [streakStats, setStreakStats] = useState({
    currentStreak: streakData?.currentStreak || 0,
    maxStreak: streakData?.maxStreak || 0,
    totalDays: streakData?.totalDays || 0,
    lastVisited: streakData?.lastVisited || null,
    completedDates: streakData?.completedDates || []
  });

  const [selectedMonth, setSelectedMonth] = useState(null);
  const [tooltipInfo, setTooltipInfo] = useState(null);

  const months = [
    'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
    'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
  ];

  const monthFullNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const year = 2026;

  // Get days in month
  const getDaysInMonth = (monthIndex) => {
    return new Date(year, monthIndex + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday)
  const getFirstDayOfMonth = (monthIndex) => {
    return new Date(year, monthIndex, 1).getDay();
  };

  // Check if a specific date is completed
  const isDateCompleted = (monthIndex, day) => {
    const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return streakStats.completedDates.includes(dateStr);
  };

  // Check if dates are consecutive (for streak visualization)
  const isStreakConnected = (monthIndex, day) => {
    const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const completed = streakStats.completedDates.map(d => new Date(d).toISOString().split('T')[0]);
    
    const dateObj = new Date(dateStr);
    const prevDate = new Date(dateObj);
    prevDate.setDate(prevDate.getDate() - 1);
    const nextDate = new Date(dateObj);
    nextDate.setDate(nextDate.getDate() + 1);

    const prevDateStr = prevDate.toISOString().split('T')[0];
    const nextDateStr = nextDate.toISOString().split('T')[0];

    return completed.includes(dateStr) && (
      completed.includes(prevDateStr) || completed.includes(nextDateStr)
    );
  };

  // Render calendar grid for a month
  const renderMonthGrid = (monthIndex) => {
    const daysInMonth = getDaysInMonth(monthIndex);
    const firstDay = getFirstDayOfMonth(monthIndex);
    const days = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="day empty"></div>);
    }

    // Add days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const isCompleted = isDateCompleted(monthIndex, day);
      const isConnected = isStreakConnected(monthIndex, day);

      days.push(
        <div
          key={`day-${day}`}
          className={`day ${isCompleted ? 'completed' : ''} ${isConnected ? 'connected' : ''}`}
          onMouseEnter={() => setTooltipInfo({ monthIndex, day, isCompleted })}
          onMouseLeave={() => setTooltipInfo(null)}
        >
          {day}
          {tooltipInfo?.monthIndex === monthIndex && tooltipInfo?.day === day && (
            <div className="tooltip">
              {monthFullNames[monthIndex]} {day}, {year}
              <br />
              {isCompleted ? '✓ Completed' : 'Not completed'}
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="streak-tracker">
      {/* Header */}
      <div className="streak-header">
        <div className="header-content">
          <h1 className="tracker-title">
            <Flame size={32} className="flame-icon" /> STREAKS
          </h1>
          <p className="tracker-subtitle">Track your daily consistency and build unstoppable habits</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="metrics-container">
        <div className="metric-card current-streak">
          <div className="metric-icon">
            <Flame size={28} />
          </div>
          <div className="metric-content">
            <div className="metric-label">CURRENT STREAK</div>
            <div className="metric-value">{streakStats.currentStreak}</div>
            <div className="metric-unit">Days</div>
          </div>
          <div className="metric-accent"></div>
        </div>

        <div className="metric-card max-streak">
          <div className="metric-icon">
            <Trophy size={28} />
          </div>
          <div className="metric-content">
            <div className="metric-label">MAX STREAK</div>
            <div className="metric-value">{streakStats.maxStreak}</div>
            <div className="metric-unit">Days</div>
          </div>
          <div className="metric-accent"></div>
        </div>

        <div className="metric-card total-days">
          <div className="metric-icon">
            <Target size={28} />
          </div>
          <div className="metric-content">
            <div className="metric-label">TOTAL DAYS</div>
            <div className="metric-value">{streakStats.totalDays}</div>
            <div className="metric-unit">Completed</div>
          </div>
          <div className="metric-accent"></div>
        </div>
      </div>

      {/* Year Calendar Header */}
      <div className="calendar-header">
        <CalendarIcon size={24} className="calendar-header-icon" />
        <h2 className="calendar-year">Year {year} Overview</h2>
        <div className="legend">
          <div className="legend-item">
            <div className="legend-color completed"></div>
            <span>Completed</span>
          </div>
          <div className="legend-item">
            <div className="legend-color empty"></div>
            <span>No Activity</span>
          </div>
        </div>
      </div>

      {/* Year Calendar Grid */}
      <div className="year-calendar">
        {months.map((month, monthIndex) => (
          <div
            key={monthIndex}
            className={`month-card ${selectedMonth === monthIndex ? 'selected' : ''}`}
            onClick={() => setSelectedMonth(selectedMonth === monthIndex ? null : monthIndex)}
          >
            <div className="month-header">
              <div className="month-name">{month}</div>
            </div>
            <div className="weekdays-header">
              <div className="weekday">S</div>
              <div className="weekday">M</div>
              <div className="weekday">T</div>
              <div className="weekday">W</div>
              <div className="weekday">T</div>
              <div className="weekday">F</div>
              <div className="weekday">S</div>
            </div>
            <div className="calendar-grid">
              {renderMonthGrid(monthIndex)}
            </div>
          </div>
        ))}
      </div>

      {/* Stats Footer */}
      <div className="stats-footer">
        <div className="footer-stat">
          <div className="stat-label">Last Activity</div>
          <div className="stat-value">
            {streakStats.lastVisited 
              ? new Date(streakStats.lastVisited).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'No activity yet'
            }
          </div>
        </div>
        <div className="footer-divider"></div>
        <div className="footer-stat">
          <div className="stat-label">Completion Rate</div>
          <div className="stat-value">
            {streakStats.totalDays > 0 
              ? `${Math.round((streakStats.totalDays / (366)) * 100)}%`
              : '0%'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreakTracker;
