import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./PreferredCourses.css";

const PreferredCourses = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
  const token = localStorage.getItem("token");

  const buildEndpointCandidates = (endpoint) => {
    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const baseWithoutAuth = API_URL.replace(/\/auth$/, "");

    const alternateEndpoint = normalizedEndpoint.startsWith("/auth/api/")
      ? normalizedEndpoint.replace("/auth/api/", "/api/")
      : normalizedEndpoint.startsWith("/api/")
        ? normalizedEndpoint.replace("/api/", "/auth/api/")
        : normalizedEndpoint;

    const candidates = [
      `${API_URL}${normalizedEndpoint}`,
      `${baseWithoutAuth}${normalizedEndpoint}`,
    ];

    if (alternateEndpoint !== normalizedEndpoint) {
      candidates.push(`${API_URL}${alternateEndpoint}`);
      candidates.push(`${baseWithoutAuth}${alternateEndpoint}`);
    }

    return [...new Set(candidates)];
  };

  const fetchWithEndpointFallback = async (endpoint, options = {}) => {
    const candidateUrls = buildEndpointCandidates(endpoint);
    let lastResponse = null;
    let lastError = null;

    for (const url of candidateUrls) {
      try {
        const response = await fetch(url, options);
        lastResponse = response;

        if (response.status === 404 || response.status === 405) {
          continue;
        }

        return response;
      } catch (err) {
        lastError = err;
      }
    }

    if (lastResponse) return lastResponse;
    throw lastError || new Error("Failed to connect to API endpoint.");
  };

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
    const loadPreferredCourses = async () => {
      setLoading(true);
      setError("");
      setNotice("");

      if (!username) {
        setError("Please login to view your preferred courses.");
        navigate("/login");
        return;
      }

      try {
        const response = await fetchWithEndpointFallback(
          `/api/preferred-courses/?username=${encodeURIComponent(username)}`,
          {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              "Content-Type": "application/json",
            }
          }
        );
        const data = await response.json();

        if (data.success && Array.isArray(data.courses)) {
          setCourses(data.courses || []);
          if (!data.courses || data.courses.length === 0) {
            setNotice("You haven't selected any preferred courses yet. Browse all courses to add preferences.");
          }
        } else {
          setCourses([]);
          setNotice("No preferred courses found. Add your preferences to get started!");
        }
      } catch (err) {
        console.error("Failed to load preferred courses:", err);
        setError("Unable to connect to the server. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadPreferredCourses();
  }, [username, navigate, API_URL, token]);

  const handleEnrollCourse = async (courseId) => {
    setActionLoading(prev => ({ ...prev, [courseId]: 'enroll' }));
    try {
      const response = await fetchWithEndpointFallback("/api/my-courses/enroll/", {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          course_id: courseId
        })
      });

      const data = await response.json();
      if (data.success) {
        setSuccessMessage("Course enrolled successfully! Redirecting...");
        setTimeout(() => {
          navigate("/student/my-courses");
        }, 1500);
      } else {
        setError(data.error || "Failed to enroll. Please try again.");
      }
    } catch (err) {
      console.error("Failed to enroll:", err);
      setError("Error enrolling in course. Please try again.");
    } finally {
      setActionLoading(prev => ({ ...prev, [courseId]: null }));
    }
  };

  const handleRemovePreference = async (courseId) => {
    setActionLoading(prev => ({ ...prev, [courseId]: 'remove' }));
    try {
      const response = await fetchWithEndpointFallback("/api/preferred-courses/remove/", {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          course_id: courseId
        })
      });

      const data = await response.json();
      if (data.success) {
        setCourses(courses.filter(c => c.id !== courseId && c.course_id !== courseId));
        setSuccessMessage("Course removed from preferences");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setError(data.error || "Failed to remove. Please try again.");
      }
    } catch (err) {
      console.error("Failed to remove preference:", err);
      setError("Error removing course. Please try again.");
    } finally {
      setActionLoading(prev => ({ ...prev, [courseId]: null }));
    }
  };

  const summary = useMemo(() => {
    return {
      total: courses.length,
      avgRating: courses.length > 0 
        ? (courses.reduce((sum, c) => sum + (c.rating || 0), 0) / courses.length).toFixed(1) 
        : 0,
      categories: [...new Set(courses.map(c => c.domain || c.category))].length
    };
  }, [courses]);

  if (loading) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />
          <div className="preferred-courses-page">
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading your preferred courses...</p>
            </div>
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

        <div className="preferred-courses-page">
          {/* Hero Section */}
          <section className="preferred-courses-hero">
            <div>
              <p className="preferred-courses-eyebrow">Your Preferences</p>
              <h1>Preferred Learning Paths</h1>
              <p className="preferred-courses-subtitle">
                Courses carefully selected based on your interests and career goals. These are the topics 
                you've shown interest in. Start learning today by enrolling in any of these courses and 
                track your progress. Build the skills employers are looking for.
              </p>
            </div>
            <div className="preferred-courses-hero-card">
              <h3>Your Preferences</h3>
              <div className="preferred-courses-metrics">
                <div>
                  <span>Courses</span>
                  <strong>{summary.total}</strong>
                </div>
                <div>
                  <span>Categories</span>
                  <strong>{summary.categories}</strong>
                </div>
                <div>
                  <span>Avg Rating</span>
                  <strong>{summary.avgRating} ⭐</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Status Messages */}
          {error && (
            <div className="alert alert-error">
              <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>{error}</p>
              <button 
                onClick={() => setError("")}
                className="alert-close"
              >
                ✕
              </button>
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success">
              <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>{successMessage}</p>
            </div>
          )}

          {notice && !error && !successMessage && (
            <div className="alert alert-notice">
              <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p>{notice}</p>
                <button 
                  className="notice-action-btn"
                  onClick={() => navigate('/student/courses')}
                >
                  Browse All Courses
                </button>
              </div>
            </div>
          )}

          {/* Courses Grid */}
          {courses.length > 0 && (
            <section className="preferred-courses-section">
              <div className="preferred-courses-header">
                <h2>Your Selected Courses ({courses.length})</h2>
                <p className="courses-count-text">All courses are curated for your learning journey</p>
              </div>

              <div className="preferred-courses-grid">
                {courses.map(course => (
                  <div 
                    key={course.id || course.course_id} 
                    className="preferred-course-card"
                  >
                    {/* Course Image */}
                    <div className="course-card-image">
                      <img 
                        src={course.thumbnail || 'https://via.placeholder.com/300x200?text=Course'} 
                        alt={course.title || course.name}
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=Course'; }}
                      />
                      <div className="course-rating-badge">
                        <span className="rating-star">⭐</span>
                        <span className="rating-value">{(course.rating || course.average_rating || 4.5).toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Course Content */}
                    <div className="course-card-content">
                      <div className="course-category">
                        <span className="category-tag">{course.domain || course.category || 'General'}</span>
                      </div>

                      <h3 className="course-title">{course.title || course.name}</h3>

                      <p className="course-description">
                        {course.shortDescription || course.description || 'Professional course for skill development'}
                      </p>

                      <div className="course-meta">
                        <div className="meta-item">
                          <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          <span>{course.lessons || course.total_lessons || 'N/A'} Lessons</span>
                        </div>
                        <div className="meta-item">
                          <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{course.duration || course.estimated_hours || '0'} Hours</span>
                        </div>
                      </div>

                      {/* Course Difficulty */}
                      {(course.difficulty || course.level) && (
                        <div className="course-difficulty">
                          <span className={`difficulty-badge difficulty-${(course.difficulty || course.level)?.toLowerCase()}`}>
                            {course.difficulty || course.level}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Course Actions */}
                    <div className="course-card-actions">
                      <button 
                        className="action-btn btn-enroll"
                        onClick={() => handleEnrollCourse(course.id || course.course_id)}
                        disabled={actionLoading[course.id || course.course_id] === 'enroll'}
                      >
                        {actionLoading[course.id || course.course_id] === 'enroll' ? (
                          <>
                            <span className="spinner-small"></span>
                            Enrolling...
                          </>
                        ) : (
                          <>
                            <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Enroll Now
                          </>
                        )}
                      </button>
                      <button 
                        className="action-btn btn-remove"
                        onClick={() => handleRemovePreference(course.id || course.course_id)}
                        disabled={actionLoading[course.id || course.course_id] === 'remove'}
                        title="Remove from preferences"
                      >
                        {actionLoading[course.id || course.course_id] === 'remove' ? (
                          <span className="spinner-small"></span>
                        ) : (
                          <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Browse More Section */}
          <section className="preferred-courses-browse-more">
            <div className="browse-content">
              <h3>Want to explore more?</h3>
              <p>Discover thousands of courses across different domains and difficulty levels</p>
              <button 
                className="browse-btn"
                onClick={() => navigate('/all-courses')}
              >
                <svg className="browse-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Browse All Courses
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default PreferredCourses;
