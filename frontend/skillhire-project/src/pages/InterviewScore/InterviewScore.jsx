import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./InterviewScore.css";

const InterviewScore = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [trend, setTrend] = useState([]);

  const username = useMemo(() => {
    if (user?.username) return user.username;
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        return JSON.parse(storedUser).username;
      } catch (err) {
        return "";
      }
    }
    return "";
  }, [user]);

  useEffect(() => {
    const loadSummary = async () => {
      setLoading(true);
      setError("");

      if (!username) {
        setError("Please login to view your interview scores.");
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/auth/api/interview-score/summary/?username=${encodeURIComponent(username)}`);
        const data = await response.json();

        if (data.success) {
          setSummary(data.summary);
          setRecent(data.recent_interviews || []);
          setTrend(data.score_trend || []);
        } else {
          setError(data.error || "Failed to load interview score summary.");
        }
      } catch (err) {
        console.error("Failed to load interview score summary:", err);
        setError("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, [username, navigate]);

  const insight = useMemo(() => {
    if (!summary) return null;
    const messages = [];

    if (summary.average_score >= 75) {
      messages.push("Your overall performance is strong. Keep pushing for consistency across roles.");
    } else if (summary.average_score >= 60) {
      messages.push("You are close to strong performance. Focus on deeper explanations and edge cases.");
    } else {
      messages.push("Work on fundamentals and structured answers to raise your baseline score.");
    }

    if (summary.violation_penalty_avg > 0) {
      messages.push("Proctoring penalties are impacting scores. Minimize violations during sessions.");
    }

    if (summary.completion_rate_avg < 70) {
      messages.push("Completion rate is low. Try to answer every question, even briefly.");
    }

    if (summary.depth_score_avg < 60) {
      messages.push("Answer depth is shallow. Add reasoning, examples, and trade-offs.");
    }

    return messages.slice(0, 3);
  }, [summary]);

  const formatMinutes = (minutes) => {
    if (!minutes) return "0 min";
    return `${Math.round(minutes)} min`;
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />

        <div className="score-page">
          <section className="score-hero">
            <div className="score-hero-text">
              <p className="score-eyebrow">Interview Score</p>
              <h1>Track every interview score with clarity.</h1>
              <p>
                Review your interview performance with detailed scores and personalized feedback. Understand your strengths,
                weaknesses, and areas that need improvement. Track your progress across multiple mock interviews over time.
                Analyze how proctoring, answer depth, and completion impact your results. Use these insights to improve and
                perform better in your next interview.
              </p>
            </div>
            <div className="score-hero-card">
              <h3>Progress Summary</h3>
              <div className="score-hero-metrics">
                <div>
                  <span>Average Score</span>
                  <strong>{summary ? summary.average_score : "--"}</strong>
                </div>
                <div>
                  <span>Best Score</span>
                  <strong>{summary ? summary.best_score : "--"}</strong>
                </div>
                <div>
                  <span>Interviews</span>
                  <strong>{summary ? summary.total_interviews : "--"}</strong>
                </div>
              </div>
              <button className="score-primary" onClick={() => navigate("/student/mock-interview")}>Start New Interview</button>
            </div>
          </section>

          {loading && <div className="score-loading">Loading score insights...</div>}
          {error && <div className="score-error">{error}</div>}

          {!loading && summary && (
            <>
              <section className="score-metrics">
                <div className="score-metric-card">
                  <h4>Average Score</h4>
                  <p className="metric-value">{summary.average_score}</p>
                  <span>Across {summary.total_interviews} interviews</span>
                </div>
                <div className="score-metric-card">
                  <h4>Completion Rate</h4>
                  <p className="metric-value">{summary.completion_rate_avg}%</p>
                  <span>Answered questions average</span>
                </div>
                <div className="score-metric-card">
                  <h4>Answer Depth</h4>
                  <p className="metric-value">{summary.depth_score_avg}</p>
                  <span>Depth score average</span>
                </div>
                <div className="score-metric-card">
                  <h4>Proctoring Impact</h4>
                  <p className="metric-value">-{summary.violation_penalty_avg}</p>
                  <span>Avg penalty per interview</span>
                </div>
                <div className="score-metric-card">
                  <h4>Time Spent</h4>
                  <p className="metric-value">{formatMinutes(summary.total_time_spent_minutes)}</p>
                  <span>Total practice time</span>
                </div>
                <div className="score-metric-card">
                  <h4>Improvement</h4>
                  <p className="metric-value">{summary.improvement_trend}%</p>
                  <span>Trend across sessions</span>
                </div>
              </section>

              <section className="score-insights">
                <div className="score-insight-card">
                  <h3>Personalized Feedback</h3>
                  <ul>
                    {insight?.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="score-breakdown-card">
                  <h3>Score Drivers</h3>
                  <div className="breakdown-row">
                    <span>Completion</span>
                    <div className="breakdown-bar">
                      <div style={{ width: `${summary.completion_rate_avg}%` }}></div>
                    </div>
                    <strong>{summary.completion_rate_avg}%</strong>
                  </div>
                  <div className="breakdown-row">
                    <span>Answer Depth</span>
                    <div className="breakdown-bar">
                      <div style={{ width: `${summary.depth_score_avg}%` }}></div>
                    </div>
                    <strong>{summary.depth_score_avg}</strong>
                  </div>
                  <div className="breakdown-row">
                    <span>Proctoring Penalty</span>
                    <div className="breakdown-bar negative">
                      <div style={{ width: `${Math.min(summary.violation_penalty_avg, 100)}%` }}></div>
                    </div>
                    <strong>-{summary.violation_penalty_avg}</strong>
                  </div>
                </div>
              </section>

              <section className="score-recent">
                <div className="score-recent-header">
                  <h2>Recent Interview Results</h2>
                  <span>{recent.length} sessions</span>
                </div>
                <div className="score-recent-grid">
                  {recent.map((item) => (
                    <div key={item.id} className="score-recent-card">
                      <div className="score-recent-top">
                        <div>
                          <p>{item.interview_type.replace("_", " ")}</p>
                          <h4>{item.job_role}</h4>
                          <span>{item.difficulty}</span>
                        </div>
                        <div className="score-pill">{item.score}</div>
                      </div>
                      <div className="score-recent-meta">
                        <div>
                          <span>Completion</span>
                          <strong>{item.completion_rate}%</strong>
                        </div>
                        <div>
                          <span>Depth</span>
                          <strong>{item.depth_score}</strong>
                        </div>
                        <div>
                          <span>Violations</span>
                          <strong>{item.violations}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="score-trend">
                <h2>Score Trend</h2>
                <div className="score-trend-line">
                  {trend.map((point) => (
                    <div key={`${point.date}-${point.score}`} className="trend-point">
                      <span>{point.score}</span>
                      <small>{point.date}</small>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default InterviewScore;
