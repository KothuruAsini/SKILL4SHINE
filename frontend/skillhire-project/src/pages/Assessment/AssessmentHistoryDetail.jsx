import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../CourseQuiz/QuizHistoryDetail.css";
import { getAssessmentAttemptById, getStoredUsername } from "../../utils/assessmentHistory";

const AssessmentHistoryDetail = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const result = useMemo(() => {
    const username = getStoredUsername();
    return getAssessmentAttemptById(attemptId, username);
  }, [attemptId]);

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  if (!result) {
    return (
      <div className="quiz-history-detail">
        <div className="error-container">
          <h2>Assessment Not Found</h2>
          <p>The requested assessment attempt could not be found.</p>
          <button onClick={() => navigate("/student/assessment-history")} className="btn-back">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isPassed = result.passed;
  const timeTaken = result.time_taken_seconds || 0;
  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;

  return (
    <div className="quiz-history-detail">
      <div className="history-detail-container">
        <div className="detail-header">
          <button onClick={() => navigate("/student/assessment-history")} className="btn-back-icon">
            ← Back
          </button>
          <div className="detail-title">
            <h1>{result.assessment_title || "Assessment Attempt"}</h1>
            <p className="detail-subtitle">{result.assessment_description || "Assessment review and question-by-question details."}</p>
          </div>
        </div>

        <div className={`overview-section ${isPassed ? "pass" : "fail"}`}>
          <div className="overview-header">
            <div className="status-badge">
              {isPassed ? "✓ PASSED" : "◯ NOT PASSED"}
            </div>
            <h2>Assessment Overview</h2>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <span className="stat-label">Score</span>
                <span className={`stat-number ${isPassed ? "pass" : "fail"}`}>
                  {Number(result.score_percentage || 0).toFixed(1)}%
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
                  {result.submitted_at ? new Date(result.submitted_at).toLocaleDateString() : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-label">
            <span>Overall Progress</span>
            <span>{result.correct_answers} of {result.total_questions} correct</span>
          </div>
          <div className="progress-bar-large">
            <div
              className="progress-fill"
              style={{
                width: `${result.total_questions ? (result.correct_answers / result.total_questions) * 100 : 0}%`,
                background: isPassed
                  ? "linear-gradient(90deg, #10b981 0%, #34d399 100%)"
                  : "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
              }}
            />
          </div>
        </div>

        <div className="questions-section">
          <h2>Question-by-Question Review</h2>
          <p className="review-sync-note">Review loaded from saved assessment history.</p>

          {(result.questions || []).map((question, index) => {
            const isUnanswered = question.user_selected_option_index === null || question.user_selected_option_index === undefined;

            return (
              <div key={question.id} className={`question-review ${question.is_correct ? "correct" : "incorrect"}`}>
                <div className="question-header" onClick={() => toggleQuestion(index)}>
                  <div className="question-info">
                    <span className="question-number">Q{question.order}</span>
                    <span className="question-text">{question.question_text}</span>
                  </div>
                  <div className="question-result">
                    <span className={`result-badge ${isUnanswered ? "unanswered" : (question.is_correct ? "correct" : "incorrect")}`}>
                      {isUnanswered ? "⊘ Unanswered" : (question.is_correct ? "✓ Correct" : "✗ Incorrect")}
                    </span>
                    <span className="toggle-icon">{expandedQuestion === index ? "▼" : "▶"}</span>
                  </div>
                </div>

                {expandedQuestion === index && (
                  <div className="question-details">
                    <div className="difficulty-info">
                      <span className={`difficulty-badge difficulty-${question.difficulty}`}>
                        {String(question.difficulty || "medium").toUpperCase()}
                      </span>
                    </div>

                    <div className="options-review">
                      <h4>Options:</h4>
                      <div className="answer-summary">
                        <div className={`answer-chip ${isUnanswered ? "unanswered" : (question.is_correct ? "correct" : "incorrect")}`}>
                          <strong>Your Answer:</strong> {question.user_selected_option_text || "Not answered"}
                        </div>
                        <div className="answer-chip correct">
                          <strong>Correct Answer:</strong> {question.correct_option_text || "N/A"}
                        </div>
                      </div>

                      {question.options.map((option) => {
                        const isUserSelected = option.text === question.user_selected_option_text;
                        const isCorrectOption = Boolean(option.is_correct);

                        return (
                          <div
                            key={option.id}
                            className={`option-review ${isCorrectOption ? "correct-option" : ""} ${isUserSelected && !isCorrectOption ? "wrong-selected" : ""} ${isUserSelected ? "user-selected" : ""}`}
                          >
                            <div className="option-icons">
                              {isCorrectOption && <span className="correct-icon">✓</span>}
                              {isUserSelected && !isCorrectOption && <span className="wrong-icon">✗</span>}
                            </div>
                            <div className="option-text-review">
                              <span className="option-label">{option.text}</span>
                              {isCorrectOption && <span className="correct-label">Correct Answer</span>}
                              {isUserSelected && (
                                <span className={`your-answer-label ${isCorrectOption ? "your-answer-correct" : ""}`}>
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

        <div className="detail-actions">
          <button onClick={() => navigate("/student/assessment-history")} className="btn-secondary">
            Back to History
          </button>
          <button onClick={() => navigate(`/student/assessment/${result.course_id}`)} className="btn-primary">
            Retake Assessment
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentHistoryDetail;