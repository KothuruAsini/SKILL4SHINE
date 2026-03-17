import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../CourseQuiz/QuizHistoryPage.css";
import { getAssessmentHistory, getStoredUsername } from "../../utils/assessmentHistory";

const AssessmentHistoryPage = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const assessmentHistory = useMemo(() => {
    const username = user?.username || getStoredUsername();
    return getAssessmentHistory(username);
  }, [user]);

  const formatSubmittedAt = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleString();
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />

        <div className="quiz-history-page">
          <div className="quiz-history-header">
            <div>
              <h1>Assessment History</h1>
              <p>Review all your assessment attempts with scores and status.</p>
            </div>
            <button className="btn-back-courses" onClick={() => navigate("/student/my-courses")}>
              Back to My Courses
            </button>
          </div>

          {assessmentHistory.length === 0 && (
            <div className="quiz-history-state">No assessment attempted yet</div>
          )}

          {assessmentHistory.length > 0 && (
            <div className="quiz-history-list-full">
              {assessmentHistory.map((attempt) => (
                <button
                  key={attempt.id}
                  className="quiz-history-item-full"
                  onClick={() => navigate(`/student/assessment-history/${attempt.id}`)}
                >
                  <div className="quiz-history-main">
                    <div className="quiz-history-title">{attempt.assessment_title || "Assessment Attempt"}</div>
                    <div className="quiz-history-time">{formatSubmittedAt(attempt.submitted_at)}</div>
                  </div>
                  <div className="quiz-history-stats">
                    <span className="history-score">{Number(attempt.score_percentage || 0).toFixed(1)}%</span>
                    <span className={`history-status ${attempt.passed ? "pass" : "fail"}`}>
                      {attempt.passed ? "Passed" : "Not Passed"}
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

export default AssessmentHistoryPage;