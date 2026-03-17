import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Flame, Trophy } from 'lucide-react';
import './StreakCalendar.css';

const API_BASE_URL = window.__API_BASE__ || 'http://localhost:8000';

const StreakCalendar = ({ user }) => {
  const [streakInfo, setStreakInfo] = useState({
    current: 0,
    longest: 0,
    total_days: 0,
    last_visited: null
  });
  
  const [visitedDates, setVisitedDates] = useState({});
  const [loading, setLoading] = useState(true);

  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const year = new Date().getFullYear();

  useEffect(() => {
    const initializeStreaks = async () => {
      await trackVisit();
      await fetchStreakInfo();
      await fetchFullYearCalendar();
    };

    initializeStreaks();
  }, []);

  const trackVisit = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      await axios.post(
        `${API_BASE_URL}/api/streak/track-visit/`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (err) {
      console.error('Failed to track visit:', err);
    }
  };

  const fetchStreakInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.get(
        `${API_BASE_URL}/api/streak/info/`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      setStreakInfo(response.data.streak || {});
    } catch (err) {
      console.error('Failed to fetch streak info:', err);
    }
  };

  const fetchFullYearCalendar = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      
      const visited = {};
      
      for (let month = 1; month <= 12; month++) {
        try {
          const response = await axios.get(
            `${API_BASE_URL}/api/streak/calendar/?year=${year}&month=${month}`,
            {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            }
          );
          
          if (response.data.calendar) {
            const monthDays = [];
            response.data.calendar.forEach(week => {
              week.forEach(day => {
                if (day.visited && day.day) {
                  monthDays.push(day.day);
                }
              });
            });
            visited[month] = monthDays;
          }
        } catch (err) {
          console.error(`Failed to fetch calendar for month ${month}:`, err);
          visited[month] = [];
        }
      }
      
      setVisitedDates(visited);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch full year calendar:', err);
      setLoading(false);
    }
  };

  const getDaysInMonth = (month) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = (month) => {
    return new Date(year, month - 1, 1).getDay();
  };

  const generateMonthDays = (month) => {
    const daysInMonth = getDaysInMonth(month);
    const firstDay = getFirstDayOfMonth(month);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const isToday = (month, day) => {
    const today = new Date();
    return day === today.getDate() && 
           (today.getMonth() + 1) === month && 
           today.getFullYear() === year;
  };

  const isVisited = (month, day) => {
    return visitedDates[month] && visitedDates[month].includes(day);
  };

  const isConsecutiveDay = (month, day) => {
    if (!isVisited(month, day)) return false;
    
    const prevDay = day - 1;
    
    if (prevDay > 0) {
      return isVisited(month, prevDay);
    } else if (month > 1) {
      const prevMonthDays = getDaysInMonth(month - 1);
      return isVisited(month - 1, prevMonthDays);
    }
    
    return false;
  };

  const getStreakColor = (streak) => {
    if (streak === 0) return '#666';
    if (streak <= 6) return '#FF6B35';
    if (streak <= 29) return '#F7C94B';
    if (streak <= 89) return '#4ECDC4';
    return '#45B7D1';
  };

  return (
    <div className="streak-calendar-wrapper-dark">
      {/* Header */}
      <div className="streak-header-dark">
        <div className="streak-title-section">
          <Flame className="streak-icon-dark" size={28} />
          <h2 className="streak-title-dark">Streaks</h2>
        </div>
        <span className="streak-year-dark">{year}</span>
      </div>

      {/* Metric Cards - Bold Style */}
      <div className="streak-metrics-dark">
        <div className="metric-card-dark metric-current">
          <div className="metric-icon-wrapper">
            <Flame size={24} color={getStreakColor(streakInfo.current)} />
          </div>
          <div className="metric-content">
            <span className="metric-label-dark">CURRENT STREAK</span>
            <span className="metric-value-dark">
              {streakInfo.current} <span className="metric-unit">Day{streakInfo.current !== 1 ? 's' : ''}</span>
            </span>
          </div>
        </div>

        <div className="metric-card-dark metric-max">
          <div className="metric-icon-wrapper">
            <Trophy size={24} color="#FFD700" />
          </div>
          <div className="metric-content">
            <span className="metric-label-dark">MAX STREAK</span>
            <span className="metric-value-dark">
              {streakInfo.longest} <span className="metric-unit">Day{streakInfo.longest !== 1 ? 's' : ''}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Full Year Calendar Grid */}
      <div className="year-calendar-dark">
        {loading ? (
          <div className="calendar-loading-dark">Loading calendar data...</div>
        ) : (
          <div className="year-grid-dark">
            {monthNames.map((monthName, index) => {
              const month = index + 1;
              const days = generateMonthDays(month);
              
              return (
                <div key={month} className="month-card-dark">
                  <div className="month-header-dark">
                    <span className="month-name-dark">{monthName}</span>
                  </div>
                  <div className="month-grid-dark">
                    {/* Weekday headers */}
                    <div className="weekday-row-dark">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <span key={i} className="weekday-dark">{d}</span>
                      ))}
                    </div>
                    {/* Days */}
                    <div className="days-grid-dark">
                      {days.map((day, dayIndex) => (
                        <div
                          key={dayIndex}
                          className={`day-cell-dark ${
                            day === null ? 'empty' : ''
                          } ${
                            isVisited(month, day) ? 'visited' : ''
                          } ${
                            isConsecutiveDay(month, day) ? 'consecutive' : ''
                          } ${
                            isToday(month, day) ? 'today' : ''
                          }`}
                        >
                          {day !== null && (
                            <>
                              <span className="day-number-dark">{day}</span>
                              {isVisited(month, day) && (
                                <div className="visited-dot-dark"></div>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="calendar-legend-dark">
        <div className="legend-item-dark">
          <div className="legend-dot-dark legend-visited"></div>
          <span>Completed</span>
        </div>
        <div className="legend-item-dark">
          <div className="legend-dot-dark legend-consecutive"></div>
          <span>Streak Continuation</span>
        </div>
        <div className="legend-item-dark">
          <div className="legend-dot-dark legend-today"></div>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
};

export default StreakCalendar;
