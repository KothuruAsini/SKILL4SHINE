import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./QuizHistoryDetail.css";

const QuizHistoryDetail = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || '';

  const getAuthToken = () => {
    const directToken = localStorage.getItem('token') || localStorage.getItem('accessToken') || localStorage.getItem('authToken');
    if (directToken) return directToken;

    const storedUser = localStorage.getItem('user');
    if (!storedUser) return "";

    try {
      const parsed = JSON.parse(storedUser);
      return parsed?.token || parsed?.access || parsed?.accessToken || "";
    } catch {
      return "";
    }
  };

  const token = getAuthToken();
  const authSchemes = token ? [`Token ${token}`, `Bearer ${token}`] : [null];

  useEffect(() => {
    const fetchResult = async () => {
      try {
        let response = null;
        for (const authValue of authSchemes) {
          const headers = {
            'Content-Type': 'application/json',
            ...(authValue ? { Authorization: authValue } : {}),
          };
          response = await fetch(`${API_URL}/api/quiz-result/${resultId}/`, { headers });
          if (response.ok || (response.status !== 401 && response.status !== 403)) {
            break;
          }
        }

        if (response.ok) {
          const data = await response.json();
          setResult(data);
        } else {
          setError("Failed to load quiz result");
        }
      } catch (err) {
        console.error("Error fetching result:", err);
        setError("Error loading quiz result");
      } finally {
        setLoading(false);
      }
    };

    if (resultId) {
      fetchResult();
    }
  }, [resultId, token, API_URL]);

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  if (loading) {
    return (
      <div className="quiz-history-detail">
        <div className="loading-container">
          <p>Loading quiz result...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-history-detail">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/student/my-courses')} className="btn-back">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="quiz-history-detail">
        <div className="error-container">
          <h2>Result Not Found</h2>
          <button onClick={() => navigate('/student/my-courses')} className="btn-back">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isPassed = result.passed;
  const timeTaken = result.time_taken_seconds;
  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;

  return (
    <div className="quiz-history-detail">
      <div className="history-detail-container">
        {/* Header */}
        <div className="detail-header">
          <button onClick={() => navigate('/student/my-courses')} className="btn-back-icon">
            ← Back
          </button>
          <div className="detail-title">
            <h1>{result.quiz.title}</h1>
            <p className="detail-subtitle">{result.quiz.description}</p>
          </div>
        </div>

        {/* Overview Stats */}
        <div className={`overview-section ${isPassed ? 'pass' : 'fail'}`}>
          <div className="overview-header">
            <div className="status-badge">
              {isPassed ? '✓ PASSED' : '◯ NOT PASSED'}
            </div>
            <h2>Quiz Overview</h2>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <span className="stat-label">Score</span>
                <span className={`stat-number ${isPassed ? 'pass' : 'fail'}`}>
                  {result.score_percentage.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✓</div>
              <div className="stat-content">
                <span className="stat-label">Correct</span>
                <span className="stat-number correct">
                  {result.correct_answers}/{result.total_questions}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✗</div>
              <div className="stat-content">
                <span className="stat-label">Wrong</span>
                <span className="stat-number wrong">
                  {result.wrong_answers}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⊘</div>
              <div className="stat-content">
                <span className="stat-label">Unanswered</span>
                <span className="stat-number unanswered">
                  {result.unanswered}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⏱</div>
              <div className="stat-content">
                <span className="stat-label">Time Taken</span>
                <span className="stat-number">
                  {minutes}m {seconds}s
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <div className="stat-content">
                <span className="stat-label">Submitted</span>
                <span className="stat-number small">
                  {new Date(result.submitted_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-section">
          <div className="progress-label">
            <span>Overall Progress</span>
            <span>{result.correct_answers} of {result.total_questions} correct</span>
          </div>
          <div className="progress-bar-large">
            <div
              className="progress-fill"
              style={{
                width: `${(result.correct_answers / result.total_questions) * 100}%`,
                background: isPassed
                  ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                  : 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
              }}
            />
          </div>
        </div>

        {/* Questions Review */}
        <div className="questions-section">
          <h2>Question-by-Question Review</h2>
          <p className="review-sync-note">Review synchronized with saved attempt summary.</p>
          
          {result.questions && result.questions.map((question, index) => {
            const userSelectedOption = question.user_selected_option_id;
            const correctOptionId = question.correct_option_id;
            const isCorrect = question.is_correct;
            const selectedOption = question.options.find((opt) => opt.id === userSelectedOption);
            const correctOption = question.options.find((opt) => opt.id === correctOptionId);
            const isUnanswered = userSelectedOption === null || userSelectedOption === undefined;

            return (
              <div key={question.id} className={`question-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                <div
                  className="question-header"
                  onClick={() => toggleQuestion(index)}
                >
                  <div className="question-info">
                    <span className="question-number">Q{question.order}</span>
                    <span className="question-text">{question.question_text}</span>
                  </div>
                  <div className="question-result">
                    <span className={`result-badge ${isUnanswered ? 'unanswered' : (isCorrect ? 'correct' : 'incorrect')}`}>
                      {isUnanswered ? '⊘ Unanswered' : (isCorrect ? '✓ Correct' : '✗ Incorrect')}
                    </span>
                    <span className="toggle-icon">
                      {expandedQuestion === index ? '▼' : '▶'}
                    </span>
                  </div>
                </div>

                {expandedQuestion === index && (
                  <div className="question-details">
                    <div className="difficulty-info">
                      <span className={`difficulty-badge difficulty-${question.difficulty}`}>
                        {question.difficulty.toUpperCase()}
                      </span>
                    </div>

                    <div className="options-review">
                      <h4>Options:</h4>
                      <div className="answer-summary">
                        <div className={`answer-chip ${isUnanswered ? 'unanswered' : (isCorrect ? 'correct' : 'incorrect')}`}>
                          <strong>Your Answer:</strong> {selectedOption ? selectedOption.text : 'Not answered'}
                        </div>
                        <div className="answer-chip correct">
                          <strong>Correct Answer:</strong> {correctOption ? correctOption.text : 'N/A'}
                        </div>
                      </div>
                      {question.options.map((option) => {
                        const isUserSelected = option.id === userSelectedOption;
                        const isCorrectOption = option.id === correctOptionId;

                        return (
                          <div
                            key={option.id}
                            className={`option-review ${
                              isCorrectOption ? 'correct-option' : ''
                            } ${isUserSelected && !isCorrectOption ? 'wrong-selected' : ''} ${isUserSelected ? 'user-selected' : ''}`}
                          >
                            <div className="option-icons">
                              {isCorrectOption && (
                                <span className="correct-icon">✓</span>
                              )}
                              {isUserSelected && !isCorrectOption && (
                                <span className="wrong-icon">✗</span>
                              )}
                            </div>
                            <div className="option-text-review">
                              <span className="option-label">{option.text}</span>
                              {isCorrectOption && (
                                <span className="correct-label">Correct Answer</span>
                              )}
                              {isUserSelected && (
                                <span className={`your-answer-label ${isCorrectOption ? 'your-answer-correct' : ''}`}>
                                  Your Answer
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {question.explanation && (
                      <div className="explanation">
                        <h4>Explanation:</h4>
                        <p>{question.explanation}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="detail-actions">
          <button onClick={() => navigate('/student/my-courses')} className="btn-secondary">
            Back to History
          </button>
          <button
            onClick={() => navigate('/student/my-courses')}
            className="btn-primary"
          >
            Back to Courses
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizHistoryDetail;
