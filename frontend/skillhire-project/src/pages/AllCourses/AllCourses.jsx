import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import Footer from "../../components/Footer";
import "./AllCourses.css";

const AllCourses = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    domain: "",
    difficulty: "",
    search: "",
  });
  const [domains, setDomains] = useState([]);
  const [courses, setCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [enrolling, setEnrolling] = useState(null);

  const API_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    "http://localhost:8000"
  ).replace(/\/$/, "");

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

  // Get full user data from multiple sources
  const userData = useMemo(() => {
    // First check user prop
    if (user?.username) {
      return {
        username: user.username,
        id: user.id,
        email: user.email
      };
    }
    
    // Then check localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return {
          username: parsed.username || "",
          id: parsed.id,
          email: parsed.email
        };
      } catch (err) {
        return { username: "", id: null, email: "" };
      }
    }
    return { username: "", id: null, email: "" };
  }, [user]);

  const username = userData.username;

  // Load enrolled courses on mount
  useEffect(() => {
    const loadEnrolledCourses = async () => {
      if (!username) return;
      try {
        const response = await fetchWithEndpointFallback(
          `/api/my-courses/?username=${encodeURIComponent(username)}`
        );
        const data = await response.json();
        if (data.success && Array.isArray(data.courses)) {
          const ids = new Set(
            data.courses.map((course) => course.course_id || course.id)
          );
          setEnrolledCourseIds(ids);
        }
      } catch (err) {
        console.error("Failed to load enrolled courses:", err);
      }
    };
    
    loadEnrolledCourses();
  }, [username, API_URL]);

  // Load all courses once
  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetchWithEndpointFallback(`/api/courses/`);
      const data = await response.json();

      if (data.status === "success") {
        const loaded = data.data || [];
        setAllCourses(loaded);
        setCourses(loaded);
        // Always derive domains from the role field of courses
        const derived = [...new Set(
          loaded.map(c => c.role || c.domain?.name || c.domain || null).filter(Boolean)
        )].sort();
        setDomains(derived);
      } else {
        setError(data.message || "Failed to load courses");
      }
    } catch (err) {
      console.error("Failed to load courses:", err);
      setError("Failed to load courses. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Apply filters client-side whenever filters or allCourses change
  useEffect(() => {
    let result = allCourses;
    if (filters.domain) {
      const q = filters.domain.toLowerCase();
      result = result.filter(c => {
        const role = (c.role || c.domain?.name || c.domain || "").toLowerCase();
        return role === q;
      });
    }
    if (filters.difficulty) {
      result = result.filter(c =>
        (c.difficulty || "").toLowerCase() === filters.difficulty.toLowerCase()
      );
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(c =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
      );
    }
    setCourses(result);
  }, [filters, allCourses]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Handle enroll
  const handleEnroll = async (courseId) => {
    // Use the userData object that already has username, id, and email
    const { username: currentUsername, id: currentUserId, email: currentEmail } = userData;

    if (!currentUsername && !currentUserId && !currentEmail) {
      alert("Please log in to enroll in courses");
      return;
    }

    setEnrolling(courseId);
    try {
      const response = await fetchWithEndpointFallback(`/api/courses/${courseId}/enroll/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          username: currentUsername,
          user_id: currentUserId,
          email: currentEmail
        }),
      });

      const data = await response.json();

      if (data.status === "success" || data.enrolled) {
        setEnrolledCourseIds(prev => new Set([...prev, courseId]));
        
        // Also add to my-courses via my-courses API
        try {
          await fetchWithEndpointFallback("/api/my-courses/enroll/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ 
              username: currentUsername, 
              user_id: currentUserId,
              course_id: courseId 
            }),
          });
        } catch (myCourseErr) {
          console.log("My courses sync skipped:", myCourseErr);
        }
        
        // Show success and redirect to My Courses
        alert("Successfully enrolled! Redirecting to My Courses...");
        navigate("/student/my-courses");
      } else {
        alert(data.message || "Failed to enroll");
      }
    } catch (err) {
      console.error("Failed to enroll:", err);
      alert("Failed to enroll. Please try again.");
    } finally {
      setEnrolling(null);
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty) => {
    const colors = {
      beginner: '#10b981',
      intermediate: '#3b82f6',
      hard: '#f97316',
      expert: '#ef4444',
    };
    return colors[difficulty?.toLowerCase()] || '#6b7280';
  };

  return (
    <div className="dashboard">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
        <Topbar user={user} onLogout={onLogout} />
        <div className="p-4 md:p-10 space-y-10 custom-scrollbar" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-slide-up">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold uppercase tracking-widest mb-3">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                Skill4Shine Learning Hub
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Master Your Career with Expert-Led Courses
              </h1>
              <p className="text-slate-500 mt-2 font-medium">
                Explore 100+ courses across multiple domains. From technical skills to behavioral training.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 shadow-sm">
                <span className="stat-number">{courses.length}+</span> Courses
              </div>
              <div className="bg-white px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 shadow-sm">
                <span className="stat-number">{domains.length}</span> Domains
              </div>
              <div className="bg-white px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 shadow-sm">
                <span className="stat-number">10k+</span> Students
              </div>
            </div>
          </header>

          <section className="animate-slide-up stagger-1">
            <div className="courses-filters flex gap-6 flex-wrap">
              <div className="filter-group">
                <label>Domain</label>
                <select
                  value={filters.domain}
                  onChange={(e) => handleFilterChange('domain', e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Domains</option>
                  {domains.map((domain, idx) => (
                    <option key={idx} value={typeof domain === 'string' ? domain : domain.name}>
                      {typeof domain === 'string' ? domain : domain.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Difficulty</label>
                <select
                  value={filters.difficulty}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div className="filter-group search-group">
                <label>Search</label>
                <div className="search-input-wrapper">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="search-input"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading courses...</p>
            </div>
          )}

          {/* Courses Grid */}
          {!loading && !error && (
            <div className="courses-grid">
              {courses.length === 0 ? (
                <div className="no-courses">
                  <i className="fas fa-book-open"></i>
                  <h3>No courses found</h3>
                  <p>Try adjusting your filters or search term</p>
                </div>
              ) : (
                courses.map((course, index) => (
                  <article
                    key={course.id}
                    className="course-card"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Domain Badge */}
                    {course.domain && (
                      <div 
                        className="course-domain-badge"
                        style={{ backgroundColor: course.domain.color || '#7c3aed' }}
                      >
                        {course.domain.name}
                      </div>
                    )}
                    <div className="course-role">
                      {course.role || 'Any Role'}
                    </div>
                    <h3 className="course-title">
                      {course.title}
                    </h3>
                    <div 
                      className="course-difficulty"
                      style={{ color: getDifficultyColor(course.difficulty) }}
                    >
                      <i className="fas fa-signal"></i>
                      {course.difficulty || 'Beginner'}
                    </div>
                    <p className="course-description">
                      {course.description?.substring(0, 120)}
                      {course.description?.length > 120 ? '...' : ''}
                    </p>
                    <div className="course-stats-grid">
                      <div className="course-stat">
                        <i className="fas fa-clock"></i>
                        <span>{course.duration_hours || 0}h</span>
                      </div>
                      <div className="course-stat">
                        <i className="fas fa-play-circle"></i>
                        <span>{course.lesson_count || 0} lessons</span>
                      </div>
                      <div className="course-stat">
                        <i className="fas fa-lightbulb"></i>
                        <span>{course.concept_count || 0} concepts</span>
                      </div>
                      <div className="course-stat">
                        <i className="fas fa-star"></i>
                        <span>{course.rating || 4.5}</span>
                      </div>
                    </div>
                    <button
                      className={`btn-enroll ${enrolledCourseIds.has(course.id) || enrolledCourseIds.has(course.course_id) ? "enrolled" : ""}`}
                      onClick={() => handleEnroll(course.id || course.course_id)}
                      disabled={enrolling === (course.id || course.course_id) || enrolledCourseIds.has(course.id) || enrolledCourseIds.has(course.course_id)}
                    >
                      {enrolledCourseIds.has(course.id) ? (
                        <>
                          <i className="fas fa-check-circle"></i> Enrolled
                        </>
                      ) : enrolling === course.id ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i> Enrolling...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus-circle"></i> Enroll Now
                        </>
                      )}
                    </button>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default AllCourses;
