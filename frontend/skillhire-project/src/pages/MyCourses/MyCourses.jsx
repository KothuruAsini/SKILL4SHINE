import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./MyCourses.css";
import { getAssessmentHistory } from "../../utils/assessmentHistory";

const MyCourses = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [myCourses, setMyCourses] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [myCoursesLoading, setMyCoursesLoading] = useState(true);
  const [myCoursesError, setMyCoursesError] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [startedCourseIds, setStartedCourseIds] = useState(() => {
    try {
      const stored = localStorage.getItem('started_courses');
      return new Set(stored ? JSON.parse(stored) : []);
    } catch {
      return new Set();
    }
  });

  const API_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    'http://localhost:8000'
  ).replace(/\/$/, '');

  const getAuthToken = () => {
    const directToken = localStorage.getItem('token') || localStorage.getItem('accessToken') || localStorage.getItem('authToken');
    if (directToken) return directToken;

    const storedUser = localStorage.getItem('user');
    if (!storedUser) return "";

    try {
      const parsed = JSON.parse(storedUser);
      return parsed?.token || parsed?.access || parsed?.accessToken || "";
    } catch (err) {
      console.error("MyCourses - Error parsing token from localStorage user:", err);
      return "";
    }
  };

  const token = useMemo(() => getAuthToken(), [user]);
  const authSchemes = useMemo(() => (token ? [`Token ${token}`, `Bearer ${token}`] : [null]), [token]);

  const username = useMemo(() => {
    if (user?.username) return user.username;
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return parsed.username;
      } catch (err) {
        return "";
      }
    }
    return "";
  }, [user]);

  const assessmentHistory = useMemo(() => {
    return getAssessmentHistory(username);
  }, [username]);

  const formatActivityDate = useCallback((value) => {
    if (!value) return "recently";

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "recently";

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(parsed);
  }, []);

  const openAssessmentEntry = useCallback((assessmentEntry = null) => {
    const matchedCourse = assessmentEntry
      ? myCourses.find((course) => String(course.course_id || course.id) === String(assessmentEntry.course_id))
      : null;
    const course = matchedCourse || myCourses[0];
    if (!course) return;

    navigate(`/student/assessment/${course.course_id || course.id}`, {
      state: {
        courseTitle: course.title || assessmentEntry?.assessment_title || "",
        courseTopic: course.topic || "",
        courseDescription: course.description || "",
        courseRole: course.role || "",
        courseDifficulty: course.difficulty || "",
      },
    });
  }, [myCourses, navigate]);

  const loadMyCourses = useCallback(async () => {
    if (!username || username.trim() === '') {
      setMyCoursesLoading(false);
      setNotice("User not found. Please login to view your courses.");
      return;
    }

    setMyCoursesLoading(true);
    setMyCoursesError("");
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/auth/api/my-courses/?username=${encodeURIComponent(username)}`);
      const data = await response.json();

      if (data.success) {
        setMyCourses(data.courses || []);
        if (!data.courses || data.courses.length === 0) {
          setNotice("You have not enrolled in any courses yet.");
        }
      } else {
        setMyCoursesError(data.error || "Failed to load your courses.");
      }
    } catch (err) {
      console.error("Failed to load my courses:", err);
      setMyCoursesError("Unable to connect to the server.");
    } finally {
      setMyCoursesLoading(false);
    }
  }, [username, API_URL]);

  useEffect(() => {
    loadMyCourses();
  }, [loadMyCourses]);

  useEffect(() => {
    const loadQuizHistory = async () => {
      if (!token) {
        setHistoryLoading(false);
        setHistoryError("Please login to view quiz history.");
        return;
      }

      setHistoryLoading(true);
      setHistoryError("");

      try {
        const fetchWithAuthFallback = async (url) => {
          let lastResponse = null;
          for (const authValue of authSchemes) {
            const headers = {
              'Content-Type': 'application/json',
              ...(authValue ? { Authorization: authValue } : {}),
            };
            const response = await fetch(url, { headers });
            lastResponse = response;
            if (response.ok || (response.status !== 401 && response.status !== 403)) {
              return response;
            }
          }
          return lastResponse;
        };

        const historyResponse = await fetchWithAuthFallback(`${API_URL}/api/quizzes/history/`);

        if (historyResponse.ok) {
          const historyData = await historyResponse.json();
          const historyList = Array.isArray(historyData)
            ? historyData
            : (historyData.history || historyData.results || []);
          setQuizHistory(historyList);
        } else {
          setHistoryError("Failed to load quiz history.");
        }
      } catch (err) {
        console.error("Failed to load quiz metadata/history:", err);
        setHistoryError("Unable to load quiz history right now.");
      } finally {
        setHistoryLoading(false);
      }
    };

    loadQuizHistory();
  }, [API_URL, authSchemes, token]);

  const isCourseInProgress = useCallback((course) => {
    const progress = Number(course.progress_percent || 0);
    return course.status === "in_progress" || (progress > 0 && progress < 100);
  }, []);

  const isCourseCompleted = useCallback((course) => {
    const progress = Number(course.progress_percent || 0);
    return course.status === "completed" || progress >= 100;
  }, []);

  const filteredMyCourses = useMemo(() => {
    return myCourses.filter((course) => {
      const matchesTopic = !topicFilter || topicFilter === "all" || course.topic === topicFilter;
      if (!matchesTopic) return false;

      if (statusFilter === "in_progress") {
        return isCourseInProgress(course);
      }

      if (statusFilter === "completed") {
        return isCourseCompleted(course);
      }

      return true;
    });
  }, [myCourses, topicFilter, statusFilter, isCourseCompleted, isCourseInProgress]);

  const summary = useMemo(() => {
    if (myCourses.length === 0) {
      return { 
        enrolled: 0, 
        inProgress: 0, 
        completed: 0, 
        totalPracticeTasks: 0 
      };
    }
    const enrolled = myCourses.length;
    const inProgress = myCourses.filter((course) => isCourseInProgress(course)).length;
    const completed = myCourses.filter((course) => isCourseCompleted(course)).length;
    const totalPracticeTasks = myCourses.reduce((sum, c) => sum + (c.practice_tasks_completed || 0), 0);
    
    return { 
      enrolled,
      inProgress, 
      completed,
      totalPracticeTasks 
    };
  }, [myCourses, isCourseCompleted, isCourseInProgress]);

  const handleEnroll = async (courseId, courseTitle) => {
    if (!username) {
      alert("Please login to enroll");
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/api/my-courses/${courseId}/enroll/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });
      const data = await response.json();
      
      if (data.success) {
        alert(`Enrolled in "${courseTitle}" successfully!`);
        loadMyCourses(); 
      } else {
        alert(data.message || 'Failed to enroll.');
      }
    } catch (err) {
      console.error('Failed to enroll:', err);
      alert('Failed to enroll. Please try again.');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <i className="fas fa-check-circle"></i>;
      case 'in_progress':
        return <i className="fas fa-spinner"></i>;
      default:
        return <i className="fas fa-bookmark"></i>;
    }
  };

  const handleUnenroll = async (courseId, courseTitle) => {
    if (!window.confirm(`Are you sure you want to unenroll from "${courseTitle}"?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/api/my-courses/${courseId}/unenroll/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });
      const data = await response.json();
      
      if (data.success) {
        setMyCourses(prev => prev.filter(c => c.course_id !== courseId));
        alert('Successfully unenrolled from the course.');
      } else {
        alert(data.message || 'Failed to unenroll.');
      }
    } catch (err) {
      console.error('Failed to unenroll:', err);
      alert('Failed to unenroll. Please try again.');
    }
  };

  const markCourseStarted = useCallback((courseId) => {
    setStartedCourseIds(prev => {
      const next = new Set(prev);
      next.add(String(courseId));
      try {
        localStorage.setItem('started_courses', JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  const handleStartQuiz = (course) => {
    const courseId = course.course_id || course.id || course.id;
    // Navigate to Assessment for Frontend course quizzes (shows exact 20 questions)
    navigate(`/student/assessment/${courseId}`, {
      state: {
        courseTitle: course.title || "",
        courseTopic: course.topic || "",
        courseDescription: course.description || "",
        courseRole: course.role || "",
        courseDifficulty: course.difficulty || "",
      },
    });
  };

  const renderCourseCard = useCallback((course, isMyCourse = false) => {
    const courseIdStr = String(course.course_id || course.id);
    const hasStarted = course.progress_percent > 0 || startedCourseIds.has(courseIdStr);
    const hasAttemptedQuiz = quizHistory.some(h => String(h.course_id) === courseIdStr);
    return (
    <article key={course.id || course.course_id} className="my-course-card">
      <div className="card-header">
        <div className="course-role">{course.role}</div>
        {isMyCourse && course.status && (
          <span className={`status-badge status-${course.status}`}>
            {getStatusIcon(course.status)}
            <span>{course.status.replace("_", " ")}</span>
          </span>
        )}
      </div>
      
      <h3 className="course-title">{course.title}</h3>
      <p className="course-description">{course.description}</p>
      
      <div className="course-meta">
        <span className="meta-item">
          <i className="fas fa-folder"></i> {course.topic}
        </span>
        <span className="meta-item">
          <i className="fas fa-video"></i> {course.lesson_count} lessons
        </span>
        <span className="meta-item">
          <i className="fas fa-clock"></i> {course.duration_hours} hrs
        </span>
        <span className="meta-item rating">
          <i className="fas fa-star"></i> {course.rating || 4.7}
        </span>
      </div>
      
      {isMyCourse && (
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label-text">Progress</span>
            <span className="progress-percentage">{course.progress_percent}%</span>
          </div>
          <div className="progress-track">
            <div 
              className="progress-fill" 
              style={{ width: `${course.progress_percent}%` }}
            ></div>
          </div>
          {course.last_lesson && (
            <p className="last-lesson">
              <i className="fas fa-history"></i> Last: {course.last_lesson}
            </p>
          )}
        </div>
      )}
      
      <div className="card-actions">
        {isMyCourse ? (
          <>
            <button 
              className="btn-action btn-primary"
              onClick={() => {
                markCourseStarted(courseIdStr);
                navigate(`/student/course/${course.course_id}/learn`);
              }}
            >
              <i className="fas fa-play"></i>
              {hasStarted ? "Continue Learning" : "Start Learning"}
            </button>
            <button 
              className="btn-action btn-secondary"
              onClick={() => navigate(`/student/quiz/${course.course_id || course.id}`)}
            >
              <i className="fas fa-pencil-alt"></i> {hasAttemptedQuiz ? "Retake Quiz" : "Take Quiz"}
            </button>
            <button 
              className="btn-action btn-outline btn-quiz"
              onClick={() => handleStartQuiz(course)}
            >
              <i className="fas fa-clipboard-check"></i> Assessment
            </button>
          </>
        ) : (
          <button 
            className="btn-action btn-primary btn-enroll"
            onClick={() => handleEnroll(course.id || course.course_id, course.title)}
          >
            <i className="fas fa-plus-circle"></i> Enroll Now
          </button>
        )}
      </div>
      
      {isMyCourse && course.progress_percent === 0 && (
        <button 
          className="btn-unenroll"
          onClick={() => handleUnenroll(course.course_id, course.title)}
        >
          <i className="fas fa-times-circle"></i> Unenroll
        </button>
      )}
    </article>
  );
  }, [navigate, token, username, API_URL, myCourses, quizHistory, startedCourseIds, markCourseStarted]);

  if (!myCoursesLoading && !username) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username="Student" onLogout={onLogout} />
          <div className="my-courses-notice">
            <i className="fas fa-user-slash"></i>
            Please <button className="btn-login" onClick={() => navigate('/login')}>Login</button> to view courses.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />

        <div className="my-courses-page">
          <section className="my-courses-hero">
            <div className="hero-content">
              <h1 className="hero-title">Learning Hub <span className="rocket-emoji">🚀</span></h1>
              <p className="hero-subtitle">Explore courses and track your progress</p>
              
              <div className="stats-grid">
                <button
                  type="button"
                  className={`stat-card stat-enrolled ${statusFilter === "all" ? "active" : ""}`}
                  onClick={() => setStatusFilter("all")}
                >
                  <div className="stat-icon"><i className="fas fa-book-open"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.enrolled}</span>
                    <span className="stat-label">Enrolled</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`stat-card stat-progress ${statusFilter === "in_progress" ? "active" : ""}`}
                  onClick={() => setStatusFilter("in_progress")}
                >
                  <div className="stat-icon"><i className="fas fa-spinner"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.inProgress}</span>
                    <span className="stat-label">In Progress</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`stat-card stat-completed ${statusFilter === "completed" ? "active" : ""}`}
                  onClick={() => setStatusFilter("completed")}
                >
                  <div className="stat-icon"><i className="fas fa-trophy"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.completed}</span>
                    <span className="stat-label">Completed</span>
                  </div>
                </button>
              </div>
            </div>
          </section>

          <section className="tabs-section">
            <div className="my-courses-summary-label">
              <i className="fas fa-bookmark"></i> My Courses ({myCourses.length})
            </div>

            <div className="filter-row">
              <label className="filter-label">
                Filter by Topic:
                <select 
                  value={topicFilter} 
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="topic-filter"
                >
                  <option value="all">All Topics</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Data Science">Data Science</option>
                  <option value="AI/ML">AI/ML</option>
                </select>
              </label>
              <div className="filter-count">
                Showing {filteredMyCourses.length} courses
              </div>
            </div>
          </section>

          <div className="history-sections-grid">
            <section className="quiz-history-section">
              <div className="section-header-row">
                <h2 className="section-title">
                  <i className="fas fa-file-signature"></i> Recent Exams ({assessmentHistory.length})
                </h2>
                {assessmentHistory.length > 0 && (
                  <button className="btn-history-page" onClick={() => navigate('/student/assessment-history')}>
                    View All
                  </button>
                )}
              </div>
              {assessmentHistory.length > 0 ? (
                <div className="quiz-history-state">
                  Click <strong>View All</strong> to see assessment history and details.
                </div>
              ) : (
                <div className="quiz-history-state">
                  <strong>Exam not attempted yet</strong>
                  {myCourses.length > 0 && (
                    <button className="btn-history" onClick={() => openAssessmentEntry()}>
                      Start Exam
                    </button>
                  )}
                </div>
              )}
            </section>

            {!historyLoading && !historyError && quizHistory.length > 0 && (
              <section className="quiz-history-section">
                <div className="section-header-row">
                  <h2 className="section-title">
                    <i className="fas fa-history"></i> Recent Quizzes ({quizHistory.length})
                  </h2>
                  <button className="btn-history-page" onClick={() => navigate('/student/quiz-history')}>
                    View All
                  </button>
                </div>
                <div className="quiz-history-state">
                  Click <strong>View All History</strong> to see details.
                </div>
              </section>
            )}
          </div>

          {notice && (
            <div className="my-courses-notice">
              <i className="fas fa-info-circle"></i> {notice}
              <button className="btn-browse" onClick={() => navigate('/student/courses')}>
                Browse Courses
              </button>
            </div>
          )}
          {myCoursesLoading && <div className="loading-state">Loading your courses...</div>}
          {myCoursesError && <div className="error-state">{myCoursesError}</div>}
          {!myCoursesLoading && !myCoursesError && filteredMyCourses.length === 0 && (
            <div className="empty-state">
              <i className="fas fa-inbox"></i>
              {statusFilter === "all" ? (notice || "No courses match your filter") : `No ${statusFilter.replace("_", " ")} courses found.`}
              <button className="btn-browse" onClick={() => navigate('/student/courses')}>
                Browse Courses
              </button>
            </div>
          )}
          {!myCoursesLoading && filteredMyCourses.length > 0 && (
            <section className="courses-section">
              <h2 className="section-title">
                <i className="fas fa-graduation-cap"></i> Your Courses
              </h2>
              <div className="my-courses-grid">
                {filteredMyCourses.map(course => renderCourseCard(course, true))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyCourses;

