import React, { useEffect, useState } from "react";
import "./InterviewPreparationDashboard.css";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import {
  Flame,
  Code2,
  Timer,
  PlayCircle,
  BookOpen,
  Mic,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const topics = [
  [
    { name: "Full Stack Web Development", subtitle: "HTML • CSS • React • Node", total: 50, progress: 0 },
    { name: "Backend Developer Crash Course", subtitle: "APIs • Auth • Scaling", total: 50, progress: 0 },
    { name: "System Design", subtitle: "HLD • LLD • Architecture", total: 50, progress: 0 },
  ],
  [
    { name: "Database Engineering", subtitle: "SQL • NoSQL • Indexing", total: 50, progress: 0 },
    { name: "OS Internals & Kernel", subtitle: "Memory Mgmt • Scheduling • Unix", total: 50, progress: 0 },
    { name: "DevOps Fundamentals", subtitle: "Docker • CI/CD • Cloud", total: 50, progress: 0 },
  ],
  [
    { name: "DSA for Interviews", subtitle: "Arrays • Trees • Graphs", total: 50, progress: 0 },
    { name: "Machine Learning Basics", subtitle: "Python • Models • Metrics", total: 50, progress: 0 },
    { name: "Cyber Security Essentials", subtitle: "Networks • Attacks • Defense", total: 50, progress: 0 },
  ],
];

const InterviewPreparationDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();

  // eslint-disable-next-line no-unused-vars
  const [streak, setStreak] = useState(7);
  const [timeLeft, setTimeLeft] = useState(900); // 15 mins mock timer

  /* ================= MOCK TIMER ================= */
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = () => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={user?.name || "Student"} onLogout={onLogout} />

        <div className="dashboard-body">
          <div className="prep-container">
      {/* ===== HEADER ===== */}
      <div className="prep-header">
        <h1>Interview Preparation</h1>
        <p>Practice smarter. Track progress. Crack interviews 🚀</p>
      </div>

      {/* ===== STATS BAR ===== */}
      <div className="prep-stats">
        <div className="stat-card">
          <Flame className="icon fire" />
          <div>
            <h3>{streak} Days</h3>
            <p>Daily Streak</p>
          </div>
        </div>

        <div className="stat-card">
          <Code2 className="icon blue" />
          <div>
            <h3>120+</h3>
            <p>Questions Practiced</p>
          </div>
        </div>

        <div className="stat-card">
          <BookOpen className="icon purple" />
          <div>
            <h3>9</h3>
            <p>Topics Covered</p>
          </div>
        </div>
      </div>

      {/* ===== TOPIC GRID ===== */}
      <h2 className="section-title">Course Quizzes</h2>

      <div className="course-sections">
        {topics.map((section, sectionIndex) => (
          <div key={sectionIndex} className="course-section">
            <div className="topic-grid">
              {section.map((t, i) => (
                <div key={i} className="topic-card larger">
                  <h3>{t.name}</h3>
                  <p className="subtitle">{t.subtitle}</p>
                  <p>{t.total} Questions</p>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${t.progress}%` }}
                    />
                  </div>

                  <span>{t.progress}% Completed</span>

                  <div className="card-features">
                    <span className="feature">📚 Study Materials</span>
                    <span className="feature">🎯 Practice Tests</span>
                    <span className="feature">📊 Progress Tracking</span>
                  </div>

                  <button
                    onClick={() => navigate(`/student/quiz/${encodeURIComponent(t.name)}`)}
                    className="start-btn"
                  >
                    <PlayCircle size={18} />
                    Start Practice
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ===== MOCK INTERVIEW ===== */}
      <h2 className="section-title">Mock Interview</h2>

      <div className="mock-card">
        <div className="mock-left">
          <Timer className="timer-icon" />
          <h1>{formatTime()}</h1>
          <p>Interview Timer</p>
        </div>

        <div className="mock-right">
          <h3>AI Mock Interview</h3>
          <p>
            Answer real interview questions with voice & text.
            Get instant feedback.
          </p>

          <button
            className="mock-btn"
            onClick={() => navigate("/student/mock-interview")}
          >
            <Mic size={18} />
            Take Mock Interview
          </button>
        </div>
      </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewPreparationDashboard;
