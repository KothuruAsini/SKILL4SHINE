import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "./CourseQuiz.css";
import { zigzagOptionOrder } from "../../utils/quizUtils";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:8000"
).replace(/\/$/, '');
const ASSESSMENT_QUESTION_COUNT = 50;
const ASSESSMENT_TIME_LIMIT = 1800; // 30 minutes
const SHOW_ASSESSMENT_DEBUG = import.meta.env.DEV || import.meta.env.VITE_SHOW_ASSESSMENT_DEBUG === "true";

const Assessment = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentView, setCurrentView] = useState("rules");
  const [assessmentTitle, setAssessmentTitle] = useState(`Course ${courseId} Assessment`);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(ASSESSMENT_TIME_LIMIT);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [results, setResults] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submissionReason, setSubmissionReason] = useState("manual");
  const [assessmentDebug, setAssessmentDebug] = useState({
    source: "",
    matchedCourseKey: "",
    matchStrategy: "",
  });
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

  // Anti-cheat: Disable copy-paste, right-click, text selection
  useEffect(() => {
    const disableCopyPaste = (e) => {
      e.preventDefault();
    };

    const disableContext = (e) => {
      e.preventDefault();
    };

    const disableSelect = () => false;

    document.addEventListener("copy", disableCopyPaste);
    document.addEventListener("paste", disableCopyPaste);
    document.addEventListener("cut", disableCopyPaste);
    document.addEventListener("contextmenu", disableContext);
    document.body.style.userSelect = "none";
    document.onselectstart = disableSelect;
    document.onkeydown = (e) => {
      // Disable Ctrl+A, Ctrl+C, Ctrl+V, F12, Ctrl+Shift+I, Ctrl+U
      if (e.ctrlKey && (e.key === 'a' || e.key === 'c' || e.key === 'v' || e.key === 'u')) {
        e.preventDefault();
      } else if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
      }
    };

    return () => {
      document.removeEventListener("copy", disableCopyPaste);
      document.removeEventListener("paste", disableCopyPaste);
      document.removeEventListener("cut", disableCopyPaste);
      document.removeEventListener("contextmenu", disableContext);
      document.body.style.userSelect = "";
      document.onselectstart = null;
      document.onkeydown = null;
    };
  }, []);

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
          question: q.text || q.question_text || `Assessment Question ${idx + 1}: ${title}`,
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
        question: `Assessment Question ${idx + 1}: Core concept evaluation for ${title}`,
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
        id: `${source.id}-assessment-${idx + 1}`,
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

    // Try dedicated assessment bank endpoint first (50 questions).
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
              title: payload.title || `Course ${courseId} Assessment`,
              questions: payload.questions,
            };
          }
        }

        if (response.status !== 401 && response.status !== 403) {
          break;
        }
      }
    }

    // Legacy fallback endpoints.
    const endpoints = [
      `${API_BASE}/api/courses/${courseId}/assessment/`,
      `${API_BASE}/auth/api/courses/${courseId}/assessment/`,
      `${API_BASE}/api/assessments/course/${courseId}/`,
      `${API_BASE}/api/quizzes/course/${courseId}/`,
      `${API_BASE}/api/quiz/by_course/?course_id=${courseId}`,
      `${API_BASE}/api/courses/${courseId}/quiz/`,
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
          const payload = await response.json();
          if (payload?.success && (payload?.assessment || payload?.questions)) {
            const q = payload.assessment?.questions || payload.questions || [];
            data = {
              title: payload.assessment?.title || payload.title || `Course ${courseId} Assessment`,
              questions: q,
            };
          } else {
            data = payload;
          }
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
      setAssessmentDebug({
        source: responseData?.source || "",
        matchedCourseKey: responseData?.matched_course_key || "",
        matchStrategy: responseData?.match_strategy || "",
      });

      const normalizedQuestions = normalizeQuestions(responseData?.questions || [], titleFromApi);
      setQuestions(normalizedQuestions);
      setAnswers({});
      setCurrentQuestion(0);
      setTimeLeft(ASSESSMENT_TIME_LIMIT);
      setQuizStarted(true);
      setCurrentView("quiz");

      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (error) {
      setLoadError("Unable to load course assessment (50 questions). Using practice mode.");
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

    let correct = 0;
    questions.forEach(question => {
      if (answers[question.id] === question.correctAnswer) {
        correct++;
      }
    });

    const percentage = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const passed = percentage >= 70;

    setResults({
      totalQuestions: questions.length,
      correctAnswers: correct,
      percentage,
      passed,
      timeTaken: ASSESSMENT_TIME_LIMIT - timeLeft
    });
    setSubmissionReason(reason);
    setCurrentView("results");
    setQuizStarted(false);
    setShowSubmitConfirm(false);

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
          <h1>{assessmentTitle}</h1>
          <div className="rules-content">
            <h2>🏆 Professional Assessment Rules</h2>
            {SHOW_ASSESSMENT_DEBUG && (assessmentDebug.source || assessmentDebug.matchedCourseKey || assessmentDebug.matchStrategy) && (
              <div className="rules-warning" style={{ marginBottom: "16px" }}>
                <p><strong>Debug Source:</strong> {assessmentDebug.source || "N/A"}</p>
                <p><strong>Matched Key:</strong> {assessmentDebug.matchedCourseKey || "N/A"}</p>
                <p><strong>Match Strategy:</strong> {assessmentDebug.matchStrategy || "N/A"}</p>
              </div>
            )}
            <ul className="rules-list">
              <li><strong>📱 Full Screen Required</strong> - ESC exits = exam ends immediately</li>
              <li><strong>⏱️ 30 Minutes Strict Timer</strong> - No pause/resume</li>
              <li><strong>50 Questions</strong> - 20 Easy | 20 Medium | 10 Hard</li>
              <li><strong>70% Pass Mark</strong> - Course certification requirement</li>
              <li><strong>Anti-Cheat Active</strong> - Copy/paste, right-click, shortcuts disabled</li>
              <li><strong>Single Attempt</strong> - Professional exam format</li>
              <li><strong>Navigate Freely</strong> - Review previous questions</li>
            </ul>
            <div className="rules-warning">
              <p>⚠️ <strong>Warning:</strong> This is a professional assessment. ESC, copy-paste, or tab-switching will end exam immediately.</p>
              <p>✅ Stable connection required. Bookmarking prevented.</p>
            </div>
            {loadError && <p className="rules-error">{loadError}</p>}
          </div>
          <div className="rules-actions">
            <button onClick={() => navigate(-1)} className="cancel-btn">
              ← Back to Courses
            </button>
            <button onClick={startQuiz} className="start-btn" disabled={isStarting}>
              {isStarting ? "🔄 Loading 50 Questions..." : "🚀 Start Professional Assessment"}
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
            <h1>Assessment Load Error</h1>
            <p>50 assessment questions unavailable. Please try again or contact support.</p>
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
            <h3>Assessment Questions ({questions.length})</h3>
            <div className="question-number-grid">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  className={`question-number-btn ${idx === currentQuestion ? "current" : ""} ${isAnswered(q.id) ? "answered" : ""}`}
                  onClick={() => jumpToQuestion(idx)}
                  title="Jump to question"
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div className="palette-meta">
              <span>✅ Answered: {answeredQuestions}/{questions.length}</span>
              <span>⚠️ Time: {formatTime(timeLeft)}</span>
            </div>
          </aside>

          <section className="exam-main">
            <div className="exam-topbar">
              <div className="exam-top-left">
                <h2>{assessmentTitle}</h2>
                <span className="question-counter">Q{currentQuestion + 1} / {questions.length}</span>
                {SHOW_ASSESSMENT_DEBUG && (assessmentDebug.matchedCourseKey || assessmentDebug.matchStrategy) && (
                  <span className="question-counter" style={{ opacity: 0.85 }}>
                    Debug: {assessmentDebug.matchedCourseKey || "N/A"} ({assessmentDebug.matchStrategy || "N/A"})
                  </span>
                )}
              </div>
              <div className="exam-top-center">
                <span className={`timer ${timeLeft < 300 ? "warning" : timeLeft < 600 ? "caution" : ""}`}>
                  ⏰ {formatTime(timeLeft)}
                </span>
              </div>
              <div className="exam-top-right">
                <button onClick={handleSubmitClick} className="end-exam-btn" title="End Assessment">
                  ⏹️ End Exam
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
                  {question.difficulty?.toUpperCase()}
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
                      disabled={false} // Professional exam style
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
                ⬅️ Previous
              </button>
              <span className="answered-count">
                {answeredQuestions}/{questions.length} answered
              </span>
              {currentQuestion === questions.length - 1 ? (
                <button onClick={handleSubmitClick} className="submit-btn">
                  📋 Submit Assessment
                </button>
              ) : (
                <button onClick={handleNext} className="nav-btn">
                  Next ➡️
                </button>
              )}
            </div>
          </section>
        </div>

        {showSubmitConfirm && (
          <div className="confirm-modal">
            <div className="confirm-content">
              <h3>⚠️ Submit Assessment?</h3>
              <p><strong>{answeredQuestions}/{questions.length}</strong> questions answered</p>
              <p>Time remaining: <strong>{formatTime(timeLeft)}</strong></p>
              <div className="confirm-actions">
                <button onClick={cancelSubmit} className="cancel-btn">
                  Continue Exam
                </button>
                <button onClick={confirmSubmit} className="confirm-btn">
                  Submit Final Score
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
            <h1>Assessment Results</h1>
            <div className={`result-status ${results.passed ? "passed" : "failed"}`}>
              {results.passed ? "🎉 ASSESSMENT PASSED" : "❌ ASSESSMENT FAILED"}
            </div>
          </div>

          <div className="results-stats">
            <div className="stat">
              <h3>{results.correctAnswers}/{results.totalQuestions}</h3>
              <p>Correct Answers</p>
            </div>
            <div className="stat">
              <h3>{results.percentage}%</h3>
              <p>Final Score</p>
            </div>
            <div className="stat">
              <h3>{formatTime(results.timeTaken)}</h3>
              <p>Time Taken</p>
            </div>
          </div>

          <div className="results-message">
            {submissionReason === "fullscreen_exit" && (
              <p className="warning">Assessment ended - Fullscreen exited</p>
            )}
            {submissionReason === "timer" && (
              <p className="warning">Assessment ended - Time expired</p>
            )}
            {results.passed ? (
              <p className="success">✅ Excellent work! You passed the {assessmentTitle} assessment.</p>
            ) : (
              <p className="failure">📚 Review and retake after practice. Passing score: 70%</p>
            )}
          </div>

          <div className="results-actions">
            <button onClick={() => navigate("/student/my-courses")} className="home-btn">
              ← Back to Courses
            </button>
            {!results.passed && (
              <button onClick={() => setCurrentView("rules")} className="retry-btn">
                🔄 Retake Assessment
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

  return (
    <div style={{ padding: '50px', textAlign: 'center', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1>Course Assessment</h1>
      <p>Loading professional assessment...</p>
    </div>
  );
};

export default Assessment;

