import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import './QuizHistoryPage.css';

const QuizHistoryPage = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [quizHistory, setQuizHistory] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || '';

  const getAuthToken = () => {
    const directToken = localStorage.getItem('token') || localStorage.getItem('accessToken') || localStorage.getItem('authToken');
    if (directToken) return directToken;

    const storedUser = localStorage.getItem('user');
    if (!storedUser) return '';

    try {
      const parsed = JSON.parse(storedUser);
      return parsed?.token || parsed?.access || parsed?.accessToken || '';
    } catch {
      return '';
    }
  };

  const token = useMemo(() => getAuthToken(), [user]);
  const authSchemes = useMemo(() => (token ? [`Token ${token}`, `Bearer ${token}`] : [null]), [token]);

  useEffect(() => {
    const loadQuizHistory = async () => {
      if (!token) {
        setHistoryLoading(false);
        setHistoryError('Please login to view quiz history.');
        return;
      }

      setHistoryLoading(true);
      setHistoryError('');

      try {
        let response = null;

        for (const authValue of authSchemes) {
          const headers = {
            'Content-Type': 'application/json',
            ...(authValue ? { Authorization: authValue } : {}),
          };
          response = await fetch(`${API_URL}/api/quizzes/history/`, { headers });
          if (response.ok || (response.status !== 401 && response.status !== 403)) {
            break;
          }
        }

        if (!response || !response.ok) {
          setHistoryError('Failed to load quiz history.');
          return;
        }

        const historyData = await response.json();
        const historyList = Array.isArray(historyData)
          ? historyData
          : (historyData.history || historyData.results || []);

        setQuizHistory(historyList);
      } catch (err) {
        console.error('Failed to load quiz history:', err);
        setHistoryError('Unable to load quiz history right now.');
      } finally {
        setHistoryLoading(false);
      }
    };

    loadQuizHistory();
  }, [API_URL, authSchemes, token]);

  const formatSubmittedAt = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString();
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || 'Student'} onLogout={onLogout} />

        <div className="quiz-history-page">
          <div className="quiz-history-header">
            <div>
              <h1>Quiz History</h1>
              <p>Review all your quiz attempts with scores and status.</p>
            </div>
            <button className="btn-back-courses" onClick={() => navigate('/student/my-courses')}>
              Back to My Courses
            </button>
          </div>

          {historyLoading && <div className="quiz-history-state">Loading quiz history...</div>}
          {!historyLoading && historyError && <div className="quiz-history-state error">{historyError}</div>}
          {!historyLoading && !historyError && quizHistory.length === 0 && (
            <div className="quiz-history-state">No quiz taken yet</div>
          )}

          {!historyLoading && !historyError && quizHistory.length > 0 && (
            <div className="quiz-history-list-full">
              {quizHistory.map((attempt) => (
                <button
                  key={attempt.id}
                  className="quiz-history-item-full"
                  onClick={() => navigate(`/student/quiz/${attempt.id}/details`)}
                >
                  <div className="quiz-history-main">
                    <div className="quiz-history-title">{attempt.quiz_title || 'Quiz Attempt'}</div>
                    <div className="quiz-history-time">{formatSubmittedAt(attempt.submitted_at)}</div>
                  </div>
                  <div className="quiz-history-stats">
                    <span className="history-score">{Number(attempt.score_percentage || 0).toFixed(1)}%</span>
                    <span className={`history-status ${attempt.passed ? 'pass' : 'fail'}`}>
                      {attempt.passed ? 'Passed' : 'Not Passed'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default QuizHistoryPage;
