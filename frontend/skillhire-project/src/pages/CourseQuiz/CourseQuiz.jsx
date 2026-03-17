import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import './CourseQuiz.css';
import { zigzagOptionOrder } from '../../utils/quizUtils';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  'http://localhost:8000'
).replace(/\/$/, '');
const QUESTIONS_PER_ATTEMPT = 20;

const CourseQuiz = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [resultId, setResultId] = useState(null);
  const [resultPercentage, setResultPercentage] = useState(null);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const timerRef = useRef(null);

  const toSafeNumber = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };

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

  const buildCourseMetadataQuery = () => {
    const params = new URLSearchParams();
    const metadata = location?.state || {};

    const appendIfPresent = (key, value) => {
      if (typeof value === 'string' && value.trim()) {
        params.append(key, value.trim());
      }
    };

    appendIfPresent('course_title', metadata.courseTitle);
    appendIfPresent('course_topic', metadata.courseTopic);
    appendIfPresent('course_description', metadata.courseDescription);
    appendIfPresent('course_role', metadata.courseRole);
    appendIfPresent('course_difficulty', metadata.courseDifficulty);

    const query = params.toString();
    return query ? `?${query}` : '';
  };

  useEffect(() => {
    if (quiz && !showResults && !showReview && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [quiz, showResults, showReview]);

  const handleAutoSubmit = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    await submitQuiz(timeTaken);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    fetchQuiz();
  }, [courseId]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const metadataQuery = buildCourseMetadataQuery();
      const quizEndpoints = [
        `${API_BASE}/api/quizzes/course/${courseId}/${metadataQuery}`,
        `${API_BASE}/api/quiz/by_course/?course_id=${courseId}${metadataQuery ? `&${metadataQuery.slice(1)}` : ''}`,
      ];

      let data = null;
      let lastError = 'No quiz available for this course.';

      for (const endpoint of quizEndpoints) {
        for (const authValue of authSchemes) {
          const headers = {
            'Content-Type': 'application/json',
            ...(authValue ? { Authorization: authValue } : {}),
          };

          const response = await fetch(endpoint, { headers });

          if (response.ok) {
            data = await response.json();
            break;
          }

          try {
            const errData = await response.json();
            if (errData?.error) {
              lastError = errData.error;
            }
          } catch {
            // Keep last known error when response body is not JSON.
          }

          if (response.status !== 401 && response.status !== 403) {
            break;
          }
        }

        if (data) break;
      }

      if (!data) {
        throw new Error(lastError);
      }

      setQuiz(data);
      setTimeLeft((data.duration_minutes || 15) * 60);
      
      if (data.questions && data.questions.length > 0) {
        const prepared = data.questions.slice(0, QUESTIONS_PER_ATTEMPT).map((question, index) => ({
          ...question,
          options: zigzagOptionOrder(question.options || [], index),
        }));
        setQuestions(prepared);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, optionId) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitQuiz = async (timeTaken = null) => {
    try {
      const time = timeTaken || Math.floor((Date.now() - startTime) / 1000);
      let response = null;
      let data = null;
      const submitEndpoints = [
        `${API_BASE}/api/quiz/submit/`,
        `${API_BASE}/api/quizzes/history/save/`,
      ];

      const localCorrect = questions.reduce((acc, question) => {
        const selectedOptionId = selectedAnswers[question.id];
        const selectedOption = (question.options || []).find((option) => option.id === selectedOptionId);
        return acc + (selectedOption?.is_correct ? 1 : 0);
      }, 0);

      const localTotal = questions.length;
      const localWrong = Math.max(localTotal - localCorrect - getUnansweredCount(), 0);
      const localPercentage = localTotal > 0 ? Math.round((localCorrect / localTotal) * 100) : 0;

      for (const endpoint of submitEndpoints) {
        for (const authValue of authSchemes) {
          const headers = {
            'Content-Type': 'application/json',
            ...(authValue ? { Authorization: authValue } : {}),
          };

          response = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              quiz_id: quiz?.id,
              course_id: courseId,
              answers: selectedAnswers,
              time_taken_seconds: time,
            }),
          });

          try {
            data = await response.json();
          } catch {
            data = null;
          }

          if (response.ok || (response.status !== 401 && response.status !== 403)) {
            break;
          }
        }

        if (response?.ok) break;
      }
      
      if (response?.ok && data?.success) {
        const serverCorrect = toSafeNumber(
          data.correct_answers ?? data.correct_count ?? data.score ?? 0,
          0
        );
        const normalizedCorrect = Math.max(serverCorrect, localCorrect);
        const normalizedPercentage = toSafeNumber(
          data.score_percentage,
          Math.max(localPercentage, 0)
        );

        // Keep result payload coherent even when backend omits detailed counters.
        if ((data.correct_answers ?? null) === null) {
          data.correct_answers = normalizedCorrect;
        }
        if ((data.wrong_answers ?? null) === null) {
          data.wrong_answers = localWrong;
        }
        if ((data.unanswered ?? null) === null) {
          data.unanswered = getUnansweredCount();
        }

        setScore(normalizedCorrect);
        setResultPercentage(normalizedPercentage);
        setResultId(data.result_id);
        setShowResults(true);
      } else {
        setError(data?.error || 'Failed to submit quiz');
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz. Please try again.');
    }
  };

  const handleEndQuiz = () => {
    setShowReview(true);
  };

  const handleFinalSubmit = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    await submitQuiz(timeTaken);
    setShowReview(false);
  };

  const handleRetakeQuiz = () => {
    setShowResults(false);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setScore(0);
    setResultPercentage(null);
    setResultId(null);
    setTimeLeft((quiz?.duration_minutes || 15) * 60);
    fetchQuiz();
  };

  const getAnsweredCount = () => Object.keys(selectedAnswers).length;
  const getUnansweredCount = () => questions.length - getAnsweredCount();
  const isQuestionAnswered = (questionId) => selectedAnswers[questionId] !== undefined;

  if (loading) {
    return (
      <div className="quiz-fullscreen">
        <div className="quiz-container">
          <div className="quiz-loading">
            <div className="spinner"></div>
            <p>Loading quiz...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-fullscreen">
        <div className="quiz-container">
          <div className="quiz-error">
            <h2>Quiz Not Available</h2>
            <p>{error}</p>
            <button className="btn-back" onClick={() => navigate(-1)}>Back to Course</button>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    const totalQuestions = Math.max(1, toSafeNumber(questions.length, 0));
    const normalizedScore = Math.min(Math.max(toSafeNumber(score, 0), 0), totalQuestions);
    const computedPercentage = Math.round((normalizedScore / totalQuestions) * 100);
    const percentage = resultPercentage !== null ? toSafeNumber(resultPercentage, computedPercentage) : computedPercentage;
    const wrongCount = Math.max(totalQuestions - normalizedScore, 0);
    const passed = percentage >= (quiz?.passing_score || 50);
    
    return (
      <div className="quiz-fullscreen">
        <div className="quiz-results">
          <h2>Quiz Completed!</h2>
          <div className="score-display">
            <div className="score-circle" style={{ background: passed ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' : 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
              <span className="score-number">{normalizedScore}</span>
              <span className="score-total">/ {totalQuestions}</span>
            </div>
            <p className="score-percentage">{percentage}% Correct</p>
            <p className="score-message">{passed ? 'Congratulations! You passed!' : 'Keep practicing!'}</p>
          </div>
          <div className="results-stats">
            <div className="stat-item"><span className="stat-label">Correct</span><span className="stat-value correct">{normalizedScore}</span></div>
            <div className="stat-item"><span className="stat-label">Wrong</span><span className="stat-value wrong">{wrongCount}</span></div>
            <div className="stat-item"><span className="stat-label">Total</span><span className="stat-value">{totalQuestions}</span></div>
          </div>
          <div className="results-actions">
            <button className="btn-retake" onClick={handleRetakeQuiz}>Retake Quiz</button>
            {resultId && <button className="btn-review" onClick={() => navigate(`/student/quiz/${resultId}/details`)}>View Details</button>}
            <button className="btn-back" onClick={() => navigate(-1)}>Back to Course</button>
          </div>
          <div className="answer-review-panel">
            <h3>Answer Review</h3>
            {questions.map((q, idx) => {
              const selectedOptionId = selectedAnswers[q.id];
              const selected = (q.options || []).find((opt) => opt.id === selectedOptionId);
              const correct = (q.options || []).find((opt) => opt.is_correct);
              const unanswered = !selected;
              const isCorrect = Boolean(selected && correct && selected.id === correct.id);

              return (
                <div key={q.id} className="answer-review-item">
                  <div className="answer-review-head">
                    <p className="answer-review-question">
                    Q{idx + 1}. {q.text}
                    </p>
                    <span className={`answer-review-status ${unanswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong')}`}>
                      {unanswered ? 'Unanswered' : (isCorrect ? 'Correct' : 'Wrong')}
                    </span>
                  </div>
                  <p className={`answer-review-line your-answer ${unanswered ? 'unanswered' : (isCorrect ? 'correct' : 'wrong')}`}>
                    Your Answer: {selected ? selected.text : 'Not Answered'}
                  </p>
                  <p className="answer-review-line correct-answer">
                    Correct Answer: {correct ? correct.text : 'N/A'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (showReview) {
    return (
      <div className="quiz-fullscreen">
        <div className="quiz-review">
          <h2>Review Your Answers</h2>
          <div className="review-summary">
            <div className="summary-item answered"><span className="summary-count">{getAnsweredCount()}</span><span className="summary-label">Answered</span></div>
            <div className="summary-item unanswered"><span className="summary-count">{getUnansweredCount()}</span><span className="summary-label">Unanswered</span></div>
          </div>
          <div className="review-navigation">
            <div className="question-grid">
              {questions.map((q, idx) => (
                <button key={q.id} className={`question-number ${isQuestionAnswered(q.id) ? 'answered' : 'unanswered'} ${idx === currentQuestionIndex ? 'current' : ''}`} onClick={() => handleQuestionClick(idx)}>{idx + 1}</button>
              ))}
            </div>
            <div className="review-actions">
              <button className="btn-nav" onClick={() => handleQuestionClick(Math.max(0, currentQuestionIndex - 1))} disabled={currentQuestionIndex === 0}>Previous</button>
              <button className="btn-nav" onClick={() => handleQuestionClick(Math.min(questions.length - 1, currentQuestionIndex + 1))} disabled={currentQuestionIndex === questions.length - 1}>Next</button>
            </div>
          </div>
          <div className="review-current">
            <h3>Question {currentQuestionIndex + 1}</h3>
            <p className="question-text">{questions[currentQuestionIndex]?.text}</p>
            <div className="options-list">
              {questions[currentQuestionIndex]?.options.map(option => (
                <button key={option.id} className={`option-btn ${selectedAnswers[questions[currentQuestionIndex].id] === option.id ? 'selected' : ''}`} onClick={() => handleOptionSelect(questions[currentQuestionIndex].id, option.id)}>
                  <span className="option-letter">{String.fromCharCode(65 + questions[currentQuestionIndex].options.indexOf(option))}</span>
                  {option.text}
                </button>
              ))}
            </div>
            <div className="final-actions">
              <button className="btn-submit" onClick={handleFinalSubmit}>Submit Quiz</button>
              <button className="btn-back" onClick={() => setShowReview(false)}>Continue Quiz</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="quiz-fullscreen">
        <div className="quiz-container">
          <div className="quiz-error">
            <h2>No Questions Available</h2>
            <p>This quiz currently has no questions.</p>
            <button className="btn-back" onClick={() => navigate(-1)}>Back to Course</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="quiz-fullscreen">
      <div className="quiz-header-bar">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate(-1)}>Exit</button>
          <h2>{quiz?.title || 'Course Quiz'}</h2>
        </div>
        <div className="header-center">
          <div className={`timer ${timeLeft < 60 ? 'timer-warning' : ''}`}>
            <span className="timer-icon">⏱</span>
            <span className="timer-value">{formatTime(timeLeft)}</span>
          </div>
        </div>
        <div className="header-right">
          <button className="btn-end-quiz" onClick={handleEndQuiz}>End Quiz</button>
        </div>
      </div>

      <div className="quiz-main-layout">
        <div className="quiz-sidebar">
          <h3>Questions</h3>
          <div className="question-list">
            {questions.map((q, idx) => (
              <button key={q.id} className={`question-nav-btn ${idx === currentQuestionIndex ? 'current' : ''} ${isQuestionAnswered(q.id) ? 'answered' : ''}`} onClick={() => handleQuestionClick(idx)}>{idx + 1}</button>
            ))}
          </div>
          <div className="sidebar-legend">
            <div className="legend-item"><span className="legend-dot answered"></span><span>Answered</span></div>
            <div className="legend-item"><span className="legend-dot current"></span><span>Current</span></div>
          </div>
        </div>

        <div className="quiz-content">
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}></div>
            </div>
            <p className="progress-text">Question {currentQuestionIndex + 1} of {questions.length}</p>
          </div>

          <div className="quiz-question-card">
            <div className="question-header">
              <span className={`difficulty-badge ${currentQuestion?.difficulty}`}>{currentQuestion?.difficulty}</span>
            </div>
            <h3 className="question-text">{currentQuestion?.text}</h3>
            <div className="options-list">
              {currentQuestion?.options.map(option => (
                <button key={option.id} className={`option-btn ${selectedAnswers[currentQuestion.id] === option.id ? 'selected' : ''}`} onClick={() => handleOptionSelect(currentQuestion.id, option.id)}>
                  <span className="option-letter">{String.fromCharCode(65 + currentQuestion.options.indexOf(option))}</span>
                  {option.text}
                </button>
              ))}
            </div>

            <div className="quiz-navigation">
              <button className="btn-nav" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>Previous</button>
              <div className="answer-indicator">{isQuestionAnswered(currentQuestion.id) ? 'Answered' : 'Not answered'}</div>
              {currentQuestionIndex === questions.length - 1 ? (
                <button className="btn-submit" onClick={handleEndQuiz}>Review & Submit</button>
              ) : (
                <button className="btn-nav" onClick={handleNext}>Next</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseQuiz;
