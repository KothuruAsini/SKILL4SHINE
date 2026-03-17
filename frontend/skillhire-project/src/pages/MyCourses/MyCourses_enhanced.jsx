import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./MyCourses.css";

const MyCourses = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [allCourses, setAllCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [allCoursesLoading, setAllCoursesLoading] = useState(true);
  const [myCoursesLoading, setMyCoursesLoading] = useState(true);
  const [allCoursesError, setAllCoursesError] = useState("");
  const [myCoursesError, setMyCoursesError] = useState("");
  const [activeTab, setActiveTab] = useState("my"); // "all" or "my"
  const [topicFilter, setTopicFilter] = useState("all"); // "all", "Frontend", "Backend"
  const [notice, setNotice] = useState("");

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

  // Load all courses
  const loadAllCourses = useCallback(async () => {
    setAllCoursesLoading(true);
    setAllCoursesError("");
    
    try {
      const endpoints = [
        `${API_URL}/api/courses/`,
        `${API_URL}/auth/api/courses/`
      ];
      
      let data = null;
      for (const endpoint of endpoints) {
        const response = await fetch(endpoint);
        if (response.ok) {
          data = await response.json();
          break;
        }
      }
      
      if (data) {
        const coursesList = Array.isArray(data) 
          ? data 
          : (data.courses || data.results || []);
        setAllCourses(coursesList);
      } else {
        setAllCoursesError("No courses available");
      }
    } catch (err) {
      console.error("Failed to load all courses:", err);
      setAllCoursesError("Unable to load courses");
    } finally {
      setAllCoursesLoading(false);
    }
  }, [API_URL]);

  // Load my courses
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

  // Load on mount
  useEffect(() => {
    loadAllCourses();
    loadMyCourses();
  }, [loadAllCourses, loadMyCourses]);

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

  // Filter courses by topic
  const filteredAllCourses = useMemo(() => {
    return allCourses.filter(course => 
      !topicFilter || topicFilter === 'all' || course.topic === topicFilter
    );
  }, [allCourses, topicFilter]);

  const filteredMyCourses = useMemo(() => {
    return myCourses.filter(course => 
      !topicFilter || topicFilter === 'all' || course.topic === topicFilter
    );
  }, [myCourses, topicFilter]);

  const summary = useMemo(() => {
    if (myCourses.length === 0) {
      return { 
        enrolled: 0, 
        inProgress: 0, 
        completed: 0, 
        totalPracticeTasks: 0 
      };
    }
    const enrolled = myCourses.filter((c) => c.status === "enrolled").length;
    const inProgress = myCourses.filter((c) => c.status === "in_progress").length;
    const completed = myCourses.filter((c) => c.status === "completed").length;
    const totalPracticeTasks = myCourses.reduce((sum, c) => sum + (c.practice_tasks_completed || 0), 0);
    
    return { 
      enrolled: myCourses.length, 
      inProgress, 
      completed,
      totalPracticeTasks 
    };
  }, [myCourses]);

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
        loadMyCourses(); // Refresh my courses
        loadAllCourses(); // Refresh all courses (might mark as enrolled)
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

  const handleStartQuiz = (course) => {
    if (!course?.course_id && !course?.id) {
      alert("Unable to open quiz for this course.");
      return;
    }
    const courseId = course.course_id || course.id;
    navigate(`/student/quiz/${courseId}`, {
      state: {
        courseTitle: course.title || "",
        courseTopic: course.topic || "",
        courseDescription: course.description || "",
        courseRole: course.role || "",
        courseDifficulty: course.difficulty || "",
      },
    });
  };

  const renderCourseCard = useCallback((course, isMyCourse = false) => (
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
              onClick={() => navigate(`/student/course/${course.course_id}/learn`)}
            >
              <i className="fas fa-play"></i>
              {course.progress_percent > 0 ? "Continue" : "Start"}
            </button>
            <button 
              className="btn-action btn-secondary"
              onClick={() => handleStartQuiz(course)}
            >
              <i className="fas fa-pencil-alt"></i> Quiz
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
        <button 
          className="btn-action btn-outline"
          onClick={() => handleStartQuiz(course)}
        >
          <i className="fas fa-clipboard-check"></i> Preview Quiz
        </button>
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
  ), [navigate, token, username, API_URL, myCourses]);

  if ((!allCoursesLoading && !myCoursesLoading) && !username) {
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
                <div className="stat-card stat-enrolled">
                  <div className="stat-icon"><i className="fas fa-book-open"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.enrolled}</span>
                    <span className="stat-label">Enrolled</span>
                  </div>
                </div>
                <div className="stat-card stat-progress">
                  <div className="stat-icon"><i className="fas fa-spinner"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.inProgress}</span>
                    <span className="stat-label">In Progress</span>
                  </div>
                </div>
                <div className="stat-card stat-completed">
                  <div className="stat-icon"><i className="fas fa-trophy"></i></div>
                  <div className="stat-info">
                    <span className="stat-value">{summary.completed}</span>
                    <span className="stat-label">Completed</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <section className="tabs-section">
            <div className="tab-buttons">
              <button 
                className={`tab-btn ${activeTab === 'my' ? 'active' : ''}`}
                onClick={() => setActiveTab('my')}
              >
                <i className="fas fa-bookmark"></i> My Courses ({myCourses.length})
              </button>
              <button 
                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <i className="fas fa-th"></i> All Courses ({allCourses.length})
              </button>
            </div>

            {/* Topic Filter */}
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
                Showing {activeTab === 'my' ? filteredMyCourses.length : filteredAllCourses.length} courses
              </div>
            </div>
          </section>

          {/* Quiz History */}
          {!historyLoading && !historyError && quizHistory.length > 0 && (
            <section className="quiz-history-section">
              <h2 className="section-title">
                <i className="fas fa-history"></i> Recent Quizzes ({quizHistory.length})
              </h2>
              <div className="quiz-history-state">
                Click <strong>View All History</strong> to see details.
                <button className="btn-history" onClick={() => navigate('/student/quiz-history')}>
                  View All
                </button>
              </div>
            </section>
          )}

          {/* Notice */}
          {notice && (
            <div className="my-courses-notice">
              <i className="fas fa-info-circle"></i> {notice}
              <button className="btn-browse" onClick={() => setActiveTab('all')}>
                Browse Courses
              </button>
            </div>
          )}

          {/* All Courses Tab */}
          {activeTab === 'all' && (
            <>
              {allCoursesLoading && <div className="loading-state">Loading all courses...</div>}
              {allCoursesError && <div className="error-state">{allCoursesError}</div>}
              {!allCoursesLoading && !allCoursesError && filteredAllCourses.length === 0 && (
                <div className="empty-state">
                  <i className="fas fa-search"></i>
                  No courses match your filter
                </div>
              )}
              {!allCoursesLoading && filteredAllCourses.length > 0 && (
                <section className="courses-section">
                  <h2 className="section-title">
                    <i className="fas fa-globe"></i> Available Courses
                  </h2>
                  <div className="my-courses-grid">
                    {filteredAllCourses.map(course => renderCourseCard(course, false))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* My Courses Tab */}
          {activeTab === 'my' && (
            <>
              {myCoursesLoading && <div className="loading-state">Loading your courses...</div>}
              {myCoursesError && <div className="error-state">{myCoursesError}</div>}
              {!myCoursesLoading && !myCoursesError && filteredMyCourses.length === 0 && notice && (
                <div className="empty-state">
                  <i className="fas fa-inbox"></i>
                  {notice}
                  <button className="btn-browse" onClick={() => setActiveTab('all')}>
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
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyCourses;

