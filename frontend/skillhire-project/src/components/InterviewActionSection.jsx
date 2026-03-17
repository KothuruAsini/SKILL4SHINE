import "./InterviewActionSection.css";
import { PlayCircle, BookOpen, FileText, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

const InterviewActionSection = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem("interviewHistory");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error("Failed to parse interviewHistory:", error);
        setHistory([]);
      }
    }
  }, []);

  const latestHistory = useMemo(() => {
    return [...history]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 3);
  }, [history]);

  const formatType = (type) => {
    if (!type) return "Interview";
    return type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="interview-action-section">

      {/* 1. Interview Preparation */}
      <div className="action-card">
        <h4>Interview Preparation</h4>

        <div className="prep-buttons">
          <button onClick={() => navigate("/student/scheduler")}><ClipboardList size={16} /> Practice Questions</button>
          <button onClick={() => navigate("/student/scheduler")}><BookOpen size={16} /> Tips & Guides</button>
          <button onClick={() => navigate("/student/scheduler")}><FileText size={16} /> Study Resources</button>
        </div>
      </div>

      {/* 2. Mock Interview */}
      <div className="action-card center">
        <h4>Take a Mock Interview</h4>
        <p>Experience a real AI-powered interview.</p>

        <button className="mock-btn" onClick={() => navigate("/student/mock-interview")}>
          <PlayCircle size={18} />
          Start Mock Interview
        </button>
      </div>

      {/* 3. Past Interviews */}
      <div className="action-card">
        <div className="past-interviews-header">
          <h4>Past Interviews</h4>
          <button
            className="view-all-btn"
            onClick={() => navigate("/student/past-interviews")}
          >
            View All
          </button>
        </div>

        {latestHistory.length === 0 ? (
          <div className="past-empty">
            <p>No interviews yet.</p>
            <button
              className="view-all-btn"
              onClick={() => navigate("/student/mock-interview")}
            >
              Start Mock Interview
            </button>
          </div>
        ) : (
          <ul className="past-interviews">
            {latestHistory.map((item, index) => (
              <li key={`${item.date}-${index}`} onClick={() => navigate("/student/past-interviews")}>
                <span>{formatType(item.interviewType)}</span>
                <span className="score">{item.score}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>

    </div>
  );
};

export default InterviewActionSection;