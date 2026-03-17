import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "./CourseQuiz.css";
import { zigzagOptionOrder } from "../../utils/quizUtils";
import { getStoredUsername, saveAssessmentAttempt } from "../../utils/assessmentHistory";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:8000"
).replace(/\/$/, '');
const ASSESSMENT_QUESTION_COUNT = 50;

const CourseQuiz = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentView, setCurrentView] = useState("rules");

  const [assessmentTitle, setAssessmentTitle] = useState(`Course ${courseId}`);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
  const [quizStarted, setQuizStarted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [results, setResults] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submissionReason, setSubmissionReason] = useState("manual");
  const hasSubmittedRef = useRef(false);

  const getAuthToken = () => {
    const directToken =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken");
    if (directToken) return directToken;

    const storedUser = localStorage.getItem("user");
    if (!storedUser) return "";

    try {
      const parsed = JSON.parse(storedUser);
      return parsed?.token || parsed?.access || parsed?.accessToken || "";
    } catch {
      return "";
    }
  };

  const inferDifficulty = (index) => {
    if (index < 20) return "easy";
    if (index < 40) return "medium";
    return "hard";
  };

  const normalizeQuestions = (rawQuestions = [], title = `Course ${courseId}`) => {
    const baseQuestions = rawQuestions
      .map((q, idx) => {
        const normalizedOptions = (q.options || []).map((opt, optIdx) => ({
          id: opt.id ?? `${idx}-${optIdx}`,
          text: opt.text || opt.option_text || `Option ${String.fromCharCode(65 + optIdx)}`,
          isCorrect: Boolean(opt.is_correct),
        }));

        const arrangedOptions = zigzagOptionOrder(normalizedOptions, idx);

        const firstCorrectIndex = arrangedOptions.findIndex((opt) => opt.isCorrect);
        const correctAnswer = firstCorrectIndex >= 0 ? firstCorrectIndex : 0;

        return {
          id: q.id ?? idx + 1,
          question: q.text || q.question_text || `Question ${idx + 1} for ${title}`,
          options: arrangedOptions.map((opt) => opt.text),
          correctAnswer,
          correctText: arrangedOptions[correctAnswer]?.text || "",
          difficulty: (q.difficulty || inferDifficulty(idx)).toLowerCase(),
        };
      })
      .filter((q) => q.options.length >= 2);

    if (!baseQuestions.length) {
      return Array.from({ length: ASSESSMENT_QUESTION_COUNT }, (_, idx) => ({
        id: idx + 1,
        question: `Question ${idx + 1}: Core concept check for ${title}`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: idx % 4,
        correctText: ["Option A", "Option B", "Option C", "Option D"][idx % 4],
        difficulty: inferDifficulty(idx),
      }));
    }

    const expanded = [];
    for (let idx = 0; idx < ASSESSMENT_QUESTION_COUNT; idx += 1) {
      const source = baseQuestions[idx % baseQuestions.length];
      expanded.push({
        ...source,
        id: `${source.id}-${idx + 1}`,
        difficulty: inferDifficulty(idx),
      });
    }

    return expanded;
  };

  const buildCourseMetadataQuery = () => {
    const params = new URLSearchParams();
    const metadata = location?.state || {};

    const appendIfPresent = (key, value) => {
      if (typeof value === "string" && value.trim()) {
        params.append(key, value.trim());
      }
    };

    appendIfPresent("course_title", metadata.courseTitle);
    appendIfPresent("course_topic", metadata.courseTopic);
    appendIfPresent("course_description", metadata.courseDescription);

    const query = params.toString();
    return query ? `?${query}` : "";
  };

  const fetchAssessmentQuestions = async () => {
    const token = getAuthToken();
    const authSchemes = token ? [`Token ${token}`, `Bearer ${token}`] : [null];
    const metadataQuery = buildCourseMetadataQuery();

    const assessmentEndpoints = [
      `${API_BASE}/api/quizzes/assessment/${courseId}/${metadataQuery}`,
      `${API_BASE}/auth/api/quizzes/assessment/${courseId}/${metadataQuery}`,
    ];

    for (const endpoint of assessmentEndpoints) {
      for (const authValue of authSchemes) {
        const headers = {
          "Content-Type": "application/json",
          ...(authValue ? { Authorization: authValue } : {}),
        };

        const response = await fetch(endpoint, { headers });
        if (response.ok) {
          const payload = await response.json();
          if (payload?.questions?.length) {
            return {
              title: payload.title || `Course ${courseId}`,
              questions: payload.questions,
            };
          }
        }

        if (response.status !== 401 && response.status !== 403) {
          break;
        }
      }
    }

    const endpoints = [
      `${API_BASE}/api/quizzes/course/${courseId}/`,
      `${API_BASE}/api/quiz/by_course/?course_id=${courseId}`,
    ];

    let data = null;

    for (const endpoint of endpoints) {
      for (const authValue of authSchemes) {
        const headers = {
          "Content-Type": "application/json",
          ...(authValue ? { Authorization: authValue } : {}),
        };

        const response = await fetch(endpoint, { headers });
        if (response.ok) {
          data = await response.json();
          break;
        }

        if (response.status !== 401 && response.status !== 403) {
          break;
        }
      }

      if (data) break;
    }

    return data;
  };

  useEffect(() => {
    if (quizStarted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitQuiz("timer");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [quizStarted, timeLeft]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!quizStarted || currentView !== "quiz") return;

      const inFullscreen = Boolean(document.fullscreenElement);
      if (!inFullscreen) {
        handleSubmitQuiz("fullscreen_exit");
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [quizStarted, currentView]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const startQuiz = async () => {
    try {
      setIsStarting(true);
      setLoadError("");
      hasSubmittedRef.current = false;
      setSubmissionReason("manual");

      const responseData = await fetchAssessmentQuestions();
      const titleFromApi = responseData?.title || assessmentTitle;
      setAssessmentTitle(titleFromApi);

      const normalizedQuestions = normalizeQuestions(responseData?.questions || [], titleFromApi);

      setQuestions(normalizedQuestions);
      setAnswers({});
      setCurrentQuestion(0);
      setTimeLeft(1800);
      setQuizStarted(true);
      setCurrentView("quiz");

      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (error) {
      setLoadError("Unable to load course-based assessment questions right now.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswerSelect = (questionId, answerIndex) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const jumpToQuestion = (index) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestion(index);
    }
  };

  const handleSubmitQuiz = (reason = "manual") => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    // Calculate results
    let correct = 0;
    questions.forEach(question => {
      if (answers[question.id] === question.correctAnswer) {
        correct++;
      }
    });

    const percentage = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const passed = percentage >= 70;
    const timeTaken = 1800 - timeLeft;
    const answeredCount = Object.keys(answers).length;
    const unanswered = Math.max(questions.length - answeredCount, 0);
    const wrongAnswers = Math.max(questions.length - correct - unanswered, 0);
    const attemptQuestions = questions.map((question, index) => {
      const selectedIndex = answers[question.id];
      const selectedText = Number.isInteger(selectedIndex) ? question.options[selectedIndex] : null;

      return {
        id: question.id,
        order: index + 1,
        question_text: question.question,
        difficulty: question.difficulty,
        explanation: question.explanation || "",
        user_selected_option_index: Number.isInteger(selectedIndex) ? selectedIndex : null,
        user_selected_option_text: selectedText,
        correct_option_index: question.correctAnswer,
        correct_option_text: question.correctText || question.options[question.correctAnswer] || "N/A",
        is_correct: Number.isInteger(selectedIndex) && selectedIndex === question.correctAnswer,
        options: question.options.map((option, optionIndex) => ({
          id: `${question.id}-${optionIndex}`,
          text: option,
          is_correct: optionIndex === question.correctAnswer,
        })),
      };
    });

    saveAssessmentAttempt({
      id: `${courseId}-${Date.now()}`,
      username: getStoredUsername(),
      course_id: courseId,
      assessment_title: assessmentTitle,
      assessment_description: location?.state?.courseDescription || `Assessment for ${assessmentTitle}`,
      total_questions: questions.length,
      correct_answers: correct,
      wrong_answers: wrongAnswers,
      unanswered,
      score_percentage: percentage,
      passed,
      time_taken_seconds: timeTaken,
      submitted_at: new Date().toISOString(),
      submission_reason: reason,
      questions: attemptQuestions,
    });

    setResults({
      totalQuestions: questions.length,
      correctAnswers: correct,
      percentage,
      passed,
      timeTaken,
    });
    setSubmissionReason(reason);

    setCurrentView("results");
    setQuizStarted(false);
    setShowSubmitConfirm(false);

    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  const handleSubmitClick = () => {
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = () => {
    setShowSubmitConfirm(false);
    handleSubmitQuiz("manual");
  };

  const cancelSubmit = () => {
    setShowSubmitConfirm(false);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "easy": return "#10b981";
      case "medium": return "#f59e0b";
      case "hard": return "#ef4444";
      default: return "#6b7280";
    }
  };

  if (currentView === "rules") {
    return (
      <div className="quiz-container">
        <div className="rules-card">
          <h1>{assessmentTitle} Quiz</h1>
          <div className="rules-content">
            <h2>Quiz Rules</h2>
            <ul className="rules-list">
              <li><strong>Full Screen:</strong> Quiz will open in full screen mode</li>
              <li><strong>Time Limit:</strong> 30 minutes to complete all questions</li>
              <li><strong>Single Attempt:</strong> You can only take this quiz once</li>
              <li><strong>Passing Score:</strong> 70% or higher to pass</li>
              <li><strong>Questions:</strong> 50 total (20 Easy, 20 Medium, 10 Hard)</li>
              <li><strong>Navigation:</strong> You can go back to previous questions</li>
            </ul>
            <div className="rules-warning">
              <p>⚠️ Once you start, the timer begins and you cannot pause.</p>
              <p>Make sure you have a stable internet connection.</p>
            </div>
            {loadError && <p className="rules-error">{loadError}</p>}
          </div>
          <div className="rules-actions">
            <button onClick={() => navigate(-1)} className="cancel-btn">
              Cancel
            </button>
            <button onClick={startQuiz} className="start-btn" disabled={isStarting}>
              {isStarting ? "Preparing 50 Questions..." : "Start Quiz"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === "quiz") {
    const question = questions[currentQuestion];
    const answeredQuestions = Object.keys(answers).length;
    const isAnswered = (questionId) => answers[questionId] !== undefined;

    if (!question) {
      return (
        <div className="quiz-container">
          <div className="rules-card">
            <h1>Question Load Error</h1>
            <p>Assessment questions are unavailable. Please try again.</p>
            <div className="rules-actions">
              <button onClick={() => setCurrentView("rules")} className="cancel-btn">Back</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="quiz-container">
        <div className="exam-shell">
          <aside className="question-palette">
            <h3>Questions</h3>
            <div className="question-number-grid">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  className={`question-number-btn ${idx === currentQuestion ? "current" : ""} ${isAnswered(q.id) ? "answered" : ""}`}
                  onClick={() => jumpToQuestion(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div className="palette-meta">
              <span>Answered: {answeredQuestions}/{questions.length}</span>
              <span>Unanswered: {questions.length - answeredQuestions}</span>
            </div>
          </aside>

          <section className="exam-main">
            <div className="exam-topbar">
              <div className="exam-top-left">
                <h2>{assessmentTitle}</h2>
                <span className="question-counter">Question {currentQuestion + 1} of {questions.length}</span>
              </div>
              <div className="exam-top-center">
                <span className={`timer ${timeLeft < 300 ? "warning" : ""}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <div className="exam-top-right">
                <button onClick={handleSubmitClick} className="end-exam-btn">
                  End Exam
                </button>
              </div>
            </div>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="question-card">
              <div className="question-header">
                <span className="difficulty" style={{ color: getDifficultyColor(question.difficulty) }}>
                  {question.difficulty.toUpperCase()}
                </span>
              </div>
              <h3 className="question-text">{question.question}</h3>
              <div className="options">
                {question.options.map((option, index) => (
                  <label key={index} className="option">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={index}
                      checked={answers[question.id] === index}
                      onChange={() => handleAnswerSelect(question.id, index)}
                    />
                    <span className="option-text">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="quiz-navigation">
              <button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="nav-btn"
              >
                Previous
              </button>
              <span className="answered-count">
                Answered: {answeredQuestions}/{questions.length}
              </span>
              {currentQuestion === questions.length - 1 ? (
                <button onClick={handleSubmitClick} className="submit-btn">
                  Submit Quiz
                </button>
              ) : (
                <button onClick={handleNext} className="nav-btn">
                  Next
                </button>
              )}
            </div>
          </section>
        </div>

        {showSubmitConfirm && (
          <div className="confirm-modal">
            <div className="confirm-content">
              <h3>Submit Quiz?</h3>
              <p>You have answered {answeredQuestions} out of {questions.length} questions.</p>
              <p>Time remaining: {formatTime(timeLeft)}</p>
              <div className="confirm-actions">
                <button onClick={cancelSubmit} className="cancel-btn">
                  Continue Quiz
                </button>
                <button onClick={confirmSubmit} className="confirm-btn">
                  Submit Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentView === "results") {
    return (
      <div className="quiz-container">
        <div className="results-card">
          <div className="results-header">
            <h1>Quiz Results</h1>
            <div className={`result-status ${results.passed ? "passed" : "failed"}`}>
              {results.passed ? "🎉 PASSED" : "❌ FAILED"}
            </div>
          </div>

          <div className="results-stats">
            <div className="stat">
              <h3>{results.correctAnswers}/{results.totalQuestions}</h3>
              <p>Correct Answers</p>
            </div>
            <div className="stat">
              <h3>{results.percentage}%</h3>
              <p>Score</p>
            </div>
            <div className="stat">
              <h3>{formatTime(results.timeTaken)}</h3>
              <p>Time Taken</p>
            </div>
          </div>

          <div className="results-message">
            {submissionReason === "fullscreen_exit" && (
              <p>Your assessment was auto-submitted because fullscreen mode was exited.</p>
            )}
            {submissionReason === "timer" && (
              <p>Your assessment was auto-submitted because time ran out.</p>
            )}
            {results.passed ? (
              <p>Congratulations! You have successfully passed the {assessmentTitle} quiz.</p>
            ) : (
              <p>You need 70% to pass. Don't worry, you can try again after some practice!</p>
            )}
          </div>

          <div className="results-actions">
            <button onClick={() => navigate("/student/my-courses")} className="home-btn">
              Back to Courses
            </button>
            {!results.passed && (
              <button onClick={() => navigate("/student/my-courses")} className="retry-btn">
                Practice More
              </button>
            )}
          </div>
          <div className="review-current" style={{ marginTop: '20px', maxHeight: '40vh', overflowY: 'auto' }}>
            <h3>Correct Answers Review</h3>
            {questions.map((q, idx) => {
              const selectedIndex = answers[q.id];
              const selectedText = Number.isInteger(selectedIndex) ? q.options[selectedIndex] : "Not Answered";
              const correctText = q.correctText || q.options[q.correctAnswer] || "N/A";
              const isCorrect = Number.isInteger(selectedIndex) && selectedIndex === q.correctAnswer;

              return (
                <div key={q.id} style={{ padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
                  <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
                    Q{idx + 1}. {q.question}
                  </p>
                  <p style={{ margin: '0 0 4px 0', color: isCorrect ? '#059669' : '#b45309' }}>
                    Your Answer: {selectedText}
                  </p>
                  <p style={{ margin: 0, color: '#2563eb' }}>
                    Correct Answer: {correctText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Fallback for debugging
  return (
    <div style={{ padding: '50px', textAlign: 'center', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1>Course Quiz Debug</h1>
      <p>Course ID: {courseId}</p>
      <p>Current View: {currentView}</p>
      <p>If you see this, the component is rendering but the view logic failed.</p>
      <button onClick={() => setCurrentView("rules")}>Show Rules</button>
    </div>
  );
};

export default CourseQuiz;
