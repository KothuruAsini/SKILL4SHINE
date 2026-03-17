import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import './PastInterviews.css';

const PastInterviews = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [filteredInterviews, setFilteredInterviews] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [selectedInterviewDetails, setSelectedInterviewDetails] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    difficulty: 'all',
    dateRange: 'all',
    scoreRange: 'all'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadLocalHistory = () => {
    const savedHistory = localStorage.getItem('interviewHistory');
    if (!savedHistory) return [];
    try {
      const items = JSON.parse(savedHistory);
      if (!Array.isArray(items)) return [];
      return items.map((item, index) => ({
        id: item.id || `local-${index}-${item.date || Date.now()}`,
        interviewType: item.interviewType || 'technical',
        difficulty: item.difficulty || 'beginner',
        mode: item.mode || 'free',
        jobRole: item.jobRole || item.role || 'Mock Interview',
        domain: item.domain || 'General',
        score: Number(item.score || 0),
        recommendation: item.recommendation || 'Not Evaluated',
        completedAt: item.completedAt || item.date || item.startedAt || new Date().toISOString(),
        startedAt: item.startedAt || item.date || item.completedAt,
        timeTaken: item.timeTaken || item.durationSeconds || 0,
        durationMinutes: item.durationMinutes || item.duration_minutes || 0,
        completion_rate: item.completion_rate || 0,
        totalQuestions: item.totalQuestions || item.total_questions || 0,
        answeredQuestions: item.answeredQuestions || item.answered_questions || 0,
        violations: item.violations || 0,
        source: 'local',
      }));
    } catch (err) {
      console.error('Failed to parse interviewHistory:', err);
      return [];
    }
  };

  // Fetch past interviews from API
  useEffect(() => {
    const fetchPastInterviews = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get username from user prop, or parse from localStorage
        let username = user?.username || user?.email || user?.name;
        if (!username) {
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            try {
              const userData = JSON.parse(storedUser);
              username = userData.username || userData.email || userData.name;
            } catch (e) {
              console.error('Failed to parse stored user:', e);
            }
          }
        }

        if (!username) {
          setError('Please login to view past interviews');
          navigate('/');
          return;
        }

        const response = await fetch(`http://localhost:8000/auth/api/interview/past/?username=${encodeURIComponent(username)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch interviews: ${response.statusText}`);
        }

        const data = await response.json();
        
        const apiItems = data.success && Array.isArray(data.interviews) ? data.interviews : [];
        const formattedInterviews = apiItems.map(interview => ({
          id: interview.id,
          interviewType: interview.interview_type,
          difficulty: interview.difficulty,
          mode: interview.mode,
          jobRole: interview.job_role,
          domain: interview.domain || 'General',
          score: interview.score || 0,
          recommendation: interview.recommendation || 'Not Evaluated',
          completedAt: interview.completed_at,
          startedAt: interview.started_at,
          timeTaken: interview.time_taken || 0,
          durationMinutes: interview.duration_minutes || 0,
          completion_rate: interview.completion_rate || 0,
          totalQuestions: interview.total_questions || 0,
          answeredQuestions: interview.answered_questions || 0,
          violations: interview.violations || 0,
          source: 'api',
        }));

        const localItems = loadLocalHistory();
        const sourceItems = formattedInterviews.length > 0 ? formattedInterviews : localItems;

        setInterviews(sourceItems);

        if (sourceItems.length > 0) {
          const scores = sourceItems.map(i => i.score).filter(s => s > 0);
          const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : 0;
          const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
          const worstScore = scores.length > 0 ? Math.min(...scores) : 0;
          const improvement = scores.length >= 2 && scores[0] > 0
            ? Math.round(((scores[scores.length - 1] - scores[0]) / scores[0]) * 100)
            : 0;

          setAnalytics({
            totalInterviews: sourceItems.length,
            averageScore: avgScore,
            bestScore: bestScore,
            worstScore: worstScore,
            improvement: improvement,
            technicalCount: sourceItems.filter(i => i.interviewType === 'technical').length,
            behavioralCount: sourceItems.filter(i => i.interviewType === 'behavioral').length,
            communicationCount: sourceItems.filter(i => i.interviewType === 'communication').length,
            totalTime: sourceItems.reduce((sum, i) => sum + (i.timeTaken || 0), 0),
          });
        }
      } catch (err) {
        console.error('Error fetching past interviews:', err);
        const localItems = loadLocalHistory();
        if (localItems.length > 0) {
          setInterviews(localItems);
        } else {
          setError(err.message || 'Failed to load past interviews');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPastInterviews();
  }, [navigate, user]);

  // Filter interviews based on selected filters
  useEffect(() => {
    let filtered = interviews;

    if (filters.type !== 'all') {
      filtered = filtered.filter(interview => interview.interviewType === filters.type);
    }

    if (filters.difficulty !== 'all') {
      filtered = filtered.filter(interview => interview.difficulty === filters.difficulty);
    }

    if (filters.dateRange !== 'all') {
      const now = new Date();
      const days = parseInt(filters.dateRange);
      const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(interview => {
        const anchorDate = interview.completedAt || interview.startedAt;
        return anchorDate ? new Date(anchorDate) >= cutoffDate : false;
      });
    }

    if (filters.scoreRange !== 'all') {
      const [min, max] = filters.scoreRange.split('-').map(Number);
      filtered = filtered.filter(interview => {
        if (max) {
          return interview.score >= min && interview.score <= max;
        } else {
          return interview.score >= min;
        }
      });
    }

    setFilteredInterviews(filtered);
  }, [interviews, filters]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Unknown';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateOnly = (dateString) => {
    if (!dateString) return 'Unknown Date';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Unknown Date';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 80) return '#3b82f6';
    if (score >= 70) return '#f59e0b';
    return '#ef4444';
  };

  const getRecommendationBadge = (recommendation) => {
    const badges = {
      'Strong Hire': { color: '#10b981', bg: '#dcfce7' },
      'Hire': { color: '#3b82f6', bg: '#dbeafe' },
      'Lean Hire': { color: '#f59e0b', bg: '#fef3c7' },
      'No Hire': { color: '#ef4444', bg: '#fee2e2' }
    };
    return badges[recommendation] || badges['No Hire'];
  };

  const groupedInterviews = useMemo(() => {
    const sorted = [...filteredInterviews].sort((a, b) => {
      const dateA = new Date(a.completedAt || a.startedAt || 0).getTime();
      const dateB = new Date(b.completedAt || b.startedAt || 0).getTime();
      return dateB - dateA;
    });

    return sorted.reduce((acc, interview) => {
      const key = formatDateOnly(interview.completedAt || interview.startedAt);
      if (!acc[key]) acc[key] = [];
      acc[key].push(interview);
      return acc;
    }, {});
  }, [filteredInterviews]);

  const openDetailsModal = async (interview) => {
    setSelectedInterview(interview);
    setShowDetailsModal(true);
    
    // Fetch full details in the background
    try {
      // Get username from user prop, or parse from localStorage
      let username = user?.username || user?.email || user?.name;
      if (!username) {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            username = userData.username || userData.email || userData.name;
          } catch (e) {
            console.error('Failed to parse stored user:', e);
          }
        }
      }
      if (!username) return;

      const response = await fetch(
        `http://localhost:8000/auth/api/interview/past/${interview.id}/?username=${encodeURIComponent(username)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Transform API response to match component structure
          const details = {
            ...interview,
            strengths: data.interview.strengths || [],
            weaknesses: data.interview.weaknesses || [],
            feedback: data.interview.feedback || '',
            transcript: (data.questions || []).map((q, idx) => ({
              question: q.question_text,
              answer: q.answer_text || '',
              score: q.answer_score,
            })),
            proctoringAlerts: (data.interview.proctoring_alerts || []).map(alert => ({
              type: alert.type || 'unknown',
              severity: alert.severity || 'medium',
              timestamp: alert.timestamp || new Date().toISOString(),
            })),
            startedAt: data.interview.started_at || interview.completedAt,
          };
          setSelectedInterviewDetails(details);
        }
      }
    } catch (err) {
      console.error('Error fetching interview details:', err);
    }
  };

  const closeDetailsModal = () => {
    setSelectedInterview(null);
    setSelectedInterviewDetails(null);
    setShowDetailsModal(false);
  };

  if (loading) {
    return (
      <div className="past-interviews">
        <Sidebar onLogout={onLogout} user={user} />
        <div className="content">
          <Topbar username={user?.name || 'User'} onLogout={onLogout} />
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your interview history...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="past-interviews">
        <Sidebar onLogout={onLogout} user={user} />
        <div className="content">
          <Topbar username={user?.name || 'User'} onLogout={onLogout} />
          <div className="error-container">
            <div className="error-icon">❌</div>
            <h2>Error Loading Interviews</h2>
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="retry-btn">
              Retry
            </button>
            <button onClick={() => navigate('/student/dashboard')} className="back-btn">
              Go Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="past-interviews">
      <Sidebar onLogout={onLogout} user={user} />
      <div className="content">
        <Topbar username={user?.name || 'User'} onLogout={onLogout} />

        <div className="past-interviews-container">
          <section className="past-hero">
            <div className="past-hero-text">
              <p className="past-eyebrow">Interview History</p>
              <h1>Past Interviews</h1>
              <p>
                Review your completed interviews with a date-first timeline, detailed stats, and quick insights.
                Track improvements and revisit the sessions that matter most.
              </p>
            </div>
            <div className="past-hero-stats">
              <div className="stat-tile">
                <span>Total</span>
                <strong>{analytics.totalInterviews || 0}</strong>
              </div>
              <div className="stat-tile">
                <span>Average</span>
                <strong>{analytics.averageScore || 0}%</strong>
              </div>
              <div className="stat-tile">
                <span>Best</span>
                <strong>{analytics.bestScore || 0}%</strong>
              </div>
              <div className="stat-tile">
                <span>Trend</span>
                <strong>{analytics.improvement > 0 ? '+' : ''}{analytics.improvement || 0}%</strong>
              </div>
            </div>
          </section>

          <section className="past-filters">
            <div className="filter-group">
              <label>Type</label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
                <option value="communication">Communication</option>
                <option value="system_design">System Design</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Difficulty</label>
              <select
                value={filters.difficulty}
                onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="hard">Hard</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
              >
                <option value="all">All Time</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Score</label>
              <select
                value={filters.scoreRange}
                onChange={(e) => handleFilterChange('scoreRange', e.target.value)}
              >
                <option value="all">All Scores</option>
                <option value="90-100">90-100%</option>
                <option value="80-89">80-89%</option>
                <option value="70-79">70-79%</option>
                <option value="60-69">60-69%</option>
                <option value="0-59">Below 60%</option>
              </select>
            </div>
          </section>

          <section className="past-timeline">
            {Object.keys(groupedInterviews).length === 0 ? (
              <div className="no-interviews">
                <div className="no-interviews-icon">📊</div>
                <h3>No interviews found</h3>
                <p>Try adjusting your filters or take your first interview!</p>
                <button
                  onClick={() => navigate('/student/mock-interview')}
                  className="start-interview-btn"
                >
                  Start Interview
                </button>
              </div>
            ) : (
              Object.entries(groupedInterviews).map(([dateLabel, items]) => (
                <div key={dateLabel} className="timeline-day">
                  <div className="timeline-date">{dateLabel}</div>
                  <div className="timeline-list">
                    {items.map((interview) => (
                      <article
                        key={interview.id}
                        className="timeline-card"
                        onClick={() => openDetailsModal(interview)}
                      >
                        <div className="timeline-card-header">
                          <div>
                            <p className="timeline-type">
                              {interview.interviewType.replace('_', ' ')}
                            </p>
                            <h3>{interview.jobRole}</h3>
                            <span className="timeline-domain">{interview.domain}</span>
                          </div>
                          <div className="score-badge" style={{ backgroundColor: getScoreColor(interview.score) }}>
                            {interview.score}%
                          </div>
                        </div>

                        <div className="timeline-tags">
                          <span className={`chip difficulty-${interview.difficulty}`}>{interview.difficulty}</span>
                          <span className="chip mode-chip">{interview.mode}</span>
                          <span className="chip recommendation-chip" style={getRecommendationBadge(interview.recommendation)}>
                            {interview.recommendation}
                          </span>
                        </div>

                        <div className="timeline-meta">
                          <div>
                            <span className="meta-label">Completed</span>
                            <strong>{formatDate(interview.completedAt || interview.startedAt)}</strong>
                          </div>
                          <div>
                            <span className="meta-label">Duration</span>
                            <strong>{interview.timeTaken ? formatTime(interview.timeTaken) : `${interview.durationMinutes} min`}</strong>
                          </div>
                          <div>
                            <span className="meta-label">Questions</span>
                            <strong>{interview.answeredQuestions}/{interview.totalQuestions}</strong>
                          </div>
                          <div>
                            <span className="meta-label">Completion</span>
                            <strong>{interview.completion_rate}%</strong>
                          </div>
                        </div>

                        <div className="timeline-footer">
                          <span className="violations">⚠️ {interview.violations} alerts</span>
                          <span className="source-tag">{interview.source === 'api' ? 'Synced' : 'Local'}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>

      {/* Interview Details Modal */}
      {showDetailsModal && selectedInterview && (
        <div className="modal-overlay" onClick={closeDetailsModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Interview Details</h2>
              <button className="modal-close" onClick={closeDetailsModal}>×</button>
            </div>

            <div className="modal-body">
              {/* Interview Summary */}
              <div className="interview-summary">
                <div className="summary-score">
                  <div
                    className="score-display"
                    style={{ backgroundColor: getScoreColor(selectedInterview.score) }}
                  >
                    {selectedInterview.score}%
                  </div>
                  <div className="score-label">Overall Score</div>
                </div>

                <div className="summary-details">
                  <div className="detail-row">
                    <span className="label">Type:</span>
                    <span className="value">{selectedInterview.interviewType.replace('_', ' ')}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Difficulty:</span>
                    <span className="value">{selectedInterview.difficulty}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Job Role:</span>
                    <span className="value">{selectedInterview.jobRole}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Completed:</span>
                    <span className="value">
                      {formatDate(selectedInterview.completedAt || selectedInterviewDetails?.startedAt)}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Duration:</span>
                    <span className="value">{formatTime(selectedInterview.timeTaken)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Questions:</span>
                    <span className="value">
                      {selectedInterview.answeredQuestions}/{selectedInterview.totalQuestions}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Completion:</span>
                    <span className="value">{selectedInterview.completion_rate}%</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Recommendation:</span>
                    <span
                      className="recommendation-value"
                      style={getRecommendationBadge(selectedInterview.recommendation)}
                    >
                      {selectedInterview.recommendation}
                    </span>
                  </div>
                </div>
              </div>

              {/* Performance Analysis */}
              <div className="performance-analysis">
                <h3>Performance Analysis</h3>

                <div className="analysis-section">
                  <h4>Strengths</h4>
                  <ul>
                    {(selectedInterviewDetails?.strengths || selectedInterview?.strengths || []).map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                </div>

                <div className="analysis-section">
                  <h4>Areas for Improvement</h4>
                  <ul>
                    {(selectedInterviewDetails?.weaknesses || selectedInterview?.weaknesses || []).map((weakness, index) => (
                      <li key={index}>{weakness}</li>
                    ))}
                  </ul>
                </div>

                <div className="feedback-section">
                  <h4>Overall Feedback</h4>
                  <p>{selectedInterviewDetails?.feedback || selectedInterview?.feedback || 'No feedback available'}</p>
                </div>
              </div>

              {/* Interview Transcript */}
              <div className="transcript-section">
                <h3>Interview Transcript</h3>
                <div className="transcript-container">
                  {(selectedInterviewDetails?.transcript || selectedInterview?.transcript || []).length > 0 ? (
                    (selectedInterviewDetails?.transcript || selectedInterview?.transcript || []).map((qa, index) => (
                      <div key={index} className="transcript-item">
                        <div className="question">
                          <strong>Q{index + 1}:</strong> {qa.question}
                        </div>
                        <div className="answer">
                          <strong>Answer:</strong> {qa.answer}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-transcript">No transcript available for this interview.</p>
                  )}
                </div>
              </div>

              {/* Proctoring Alerts */}
              {(selectedInterviewDetails?.proctoringAlerts || selectedInterview?.proctoringAlerts || []).length > 0 && (
                <div className="proctoring-section">
                  <h3>Proctoring Alerts</h3>
                  <div className="alerts-list">
                    {(selectedInterviewDetails?.proctoringAlerts || selectedInterview?.proctoringAlerts || []).map((alert, index) => (
                      <div key={index} className="alert-item">
                        <div className="alert-icon">⚠️</div>
                        <div className="alert-info">
                          <div className="alert-type">{alert.type.replace('_', ' ')}</div>
                          <div className="alert-time">{formatDate(alert.timestamp)}</div>
                        </div>
                        <div className={`alert-severity ${alert.severity}`}>
                          {alert.severity}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button onClick={closeDetailsModal} className="close-btn">
                Close
              </button>
              <button
                onClick={() => navigate('/student/mock-interview')}
                className="retake-btn"
              >
                Take Similar Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PastInterviews;
