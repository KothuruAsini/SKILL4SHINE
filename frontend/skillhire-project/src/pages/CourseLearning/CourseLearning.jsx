import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import './CourseLearning.css';

// External reference links for different topics
const EXTERNAL_LINKS = {
  'Data Structures': [
    { name: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-structures/', icon: 'fas fa-book', type: 'docs' },
    { name: 'JavaScript Info', url: 'https://javascript.info/data-structures', icon: 'fas fa-code', type: 'tutorial' },
    { name: 'Visual Algo', url: 'https://visualgo.net/en', icon: 'fas fa-eye', type: 'practice' }
  ],
  'Algorithms': [
    { name: 'LeetCode', url: 'https://leetcode.com/', icon: 'fas fa-laptop-code', type: 'practice' },
    { name: 'HackerRank', url: 'https://www.hackerrank.com/', icon: 'fas fa-code', type: 'practice' },
    { name: 'Algorithm Visualizer', url: 'https://algorithm-visualizer.org/', icon: 'fas fa-eye', type: 'visualizer' }
  ],
  'System Design': [
    { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', icon: 'fab fa-github', type: 'docs' },
    { name: 'High Scalability', url: 'http://highscalability.com/', icon: 'fas fa-server', type: 'docs' },
    { name: 'AWS Architecture', url: 'https://aws.amazon.com/architecture/', icon: 'fab fa-aws', type: 'docs' }
  ],
  'Web Development': [
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', icon: 'fas fa-globe', type: 'docs' },
    { name: 'W3Schools', url: 'https://www.w3schools.com/', icon: 'fas fa-graduation-cap', type: 'tutorial' },
    { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', icon: 'fas fa-fire', type: 'tutorial' }
  ],
  'Database': [
    { name: 'SQL Tutorial', url: 'https://www.w3schools.com/sql/', icon: 'fas fa-database', type: 'tutorial' },
    { name: 'PostgreSQL Docs', url: 'https://www.postgresql.org/docs/', icon: 'fas fa-server', type: 'docs' },
    { name: 'MongoDB University', url: 'https://university.mongodb.com/', icon: 'fas fa-graduation-cap', type: 'tutorial' }
  ],
  'Behavioral': [
    { name: 'Interview Cake', url: 'https://www.interviewcake.com/', icon: 'fas fa-birthday-cake', type: 'tutorial' },
    { name: 'Pramp', url: 'https://www.pramp.com/', icon: 'fas fa-users', type: 'practice' }
  ],
  'default': [
    { name: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/', icon: 'fas fa-book', type: 'docs' },
    { name: 'W3Schools', url: 'https://www.w3schools.com/', icon: 'fas fa-graduation-cap', type: 'tutorial' },
    { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', icon: 'fas fa-fire', type: 'tutorial' }
  ]
};

const CourseLearning = ({ user, onLogout }) => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  // Course data state
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [resources, setResources] = useState([]);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completing, setCompleting] = useState(false);
  
  // Timer state - 5 mins for all lessons
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timerWarning, setTimerWarning] = useState(false);

  const API_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    'http://localhost:8000'
  ).replace(/\/$/, '');
  
  // Fixed 5 minute timer for all lessons
  const LESSON_TIMER = 5 * 60; // 5 minutes in seconds
  
  // Get topic from course for external links
  const courseTopic = course?.topic || 'default';
  const externalLinks = EXTERNAL_LINKS[courseTopic] || EXTERNAL_LINKS['default'];
  
  // Timer effect - starts when lesson is selected
  useEffect(() => {
    setTimerSeconds(LESSON_TIMER);
    setTimerActive(true);
    setTimerWarning(false);
  }, [currentLesson?.id]);

  // Timer countdown
  useEffect(() => {
    if (!timerActive || timerSeconds <= 0) return;
    
    const timer = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        // Warning at 30 seconds
        if (prev <= 30) {
          setTimerWarning(true);
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timerActive, timerSeconds]);

  // Format timer display
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const username = useMemo(() => {
    if (user?.username) return user.username;
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return parsed.username;
      } catch (err) {
        return '';
      }
    }
    return '';
  }, [user]);

  // Load lessons when component mounts or courseId changes
  useEffect(() => {
    loadLessons();
  }, [courseId, username]);

  const loadLessons = async () => {
    console.log('Loading lessons...', { username, courseId });
    if (!username || !courseId) {
      console.log('Skipping load - missing username or courseId');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const url = `${API_URL}/auth/api/courses/${courseId}/lessons/?username=${encodeURIComponent(username)}`;
      console.log('Fetching from:', url);
      const response = await fetch(url);
      const data = await response.json();
      console.log('Lessons Response:', data);
      
      if (data.success) {
        setCourse(data.course);
        setLessons(data.lessons || []);
        
        // Set the first unlocked lesson as current
        const firstUnlocked = data.lessons.find(l => !l.is_locked && !l.is_completed) || data.lessons[0];
        if (firstUnlocked) {
          setCurrentLesson(firstUnlocked);
          loadLessonResources(firstUnlocked.id);
        }
      } else {
        setError(data.error || 'Failed to load lessons');
      }
    } catch (err) {
      console.error('Error loading lessons:', err);
      setError('Failed to load lessons. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadLessonResources = async (lessonId) => {
    if (!lessonId) return;
    
    try {
      const url = `${API_URL}/auth/api/lessons/${lessonId}/resources/`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setResources(data.resources || []);
      }
    } catch (err) {
      console.error('Error loading resources:', err);
    }
  };

  const handleLessonSelect = (lesson) => {
    if (lesson.is_locked) return;
    setCurrentLesson(lesson);
    loadLessonResources(lesson.id);
  };

  const handleCompleteLesson = async () => {
    if (!currentLesson || completing) return;
    
    setCompleting(true);
    try {
      const response = await fetch(`${API_URL}/auth/api/lessons/${currentLesson.id}/complete/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, time_spent_seconds: 300 })
      });
      const data = await response.json();
      
      if (data.success) {
        // Reload lessons to update completion status
        await loadLessons();
      }
    } catch (err) {
      console.error('Error completing lesson:', err);
    } finally {
      setCompleting(false);
    }
  };

  const handleNextLesson = () => {
    const currentIndex = lessons.findIndex(l => l.id === currentLesson?.id);
    if (currentIndex >= 0 && currentIndex < lessons.length - 1) {
      const nextLesson = lessons[currentIndex + 1];
      if (!nextLesson.is_locked) {
        setCurrentLesson(nextLesson);
        loadLessonResources(nextLesson.id);
      }
    }
  };

  // Get counts for display
  const completedLessonsCount = lessons.filter(l => l.is_completed).length;
  
  // Calculate progress percentage
  const progressPercent = lessons.length > 0 ? Math.round((completedLessonsCount / lessons.length) * 100) : 0;

  // Render lesson content with all sections in div format
  const renderLessonContent = () => {
    if (!currentLesson) return null;

    const lessonSections = [
      currentLesson.content ? 'Theory' : null,
      currentLesson.examples ? 'Examples' : null,
      currentLesson.code_snippet ? 'Code' : null,
      currentLesson.practice_task ? 'Practice' : null,
      resources.length > 0 ? 'Resources' : null,
    ].filter(Boolean);
    
    return (
      <div className="cl-lesson-content">
        {/* Lesson Header */}
        <div className="cl-lesson-header">
          <div className="cl-lesson-badge">
            <span>{currentLesson.order_index}</span>
          </div>
          <div className="cl-lesson-header-info">
            <h1>{currentLesson.title}</h1>
            <div className="cl-lesson-meta">
              <span className="cl-meta-item-inline">
                <i className="fas fa-clock"></i> 
                {currentLesson.duration_minutes || 5} min
              </span>
              {currentLesson.is_completed && (
                <span className="cl-completed-badge">
                  <i className="fas fa-check-circle"></i> Completed
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="cl-lesson-overview-card">
          <div className="cl-overview-copy">
            <span className="cl-overview-kicker">Lesson Roadmap</span>
            <p>
              Read this lesson from top to bottom, pause after each section, and connect the ideas back to {course?.title || 'your course'}.
              The goal is to understand the theory clearly enough to explain it in your own words before you mark the lesson complete.
            </p>
          </div>
          <div className="cl-overview-chips">
            {lessonSections.map((section) => (
              <span key={section} className="cl-overview-chip">{section}</span>
            ))}
          </div>
        </div>
        
        {/* Main Content Section */}
        {currentLesson.content && (
          <div className="cl-section cl-content-section">
            <div className="cl-section-header">
              <i className="fas fa-book"></i>
              <h3>Theory Explanation</h3>
            </div>
            <div className="cl-section-body" dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
          </div>
        )}
        
        {/* Examples Section */}
        {currentLesson.examples && (
          <div className="cl-section cl-examples-section">
            <div className="cl-section-header">
              <i className="fas fa-lightbulb"></i>
              <h3>Worked Examples</h3>
            </div>
            <div className="cl-section-body" dangerouslySetInnerHTML={{ __html: currentLesson.examples }} />
          </div>
        )}
        
        {/* Code Snippet Section */}
        {currentLesson.code_snippet && (
          <div className="cl-section cl-code-section">
            <div className="cl-section-header">
              <i className="fas fa-code"></i>
              <h3>Code Example</h3>
            </div>
            <pre className="cl-code-block">
              <code>{currentLesson.code_snippet}</code>
            </pre>
          </div>
        )}
        
        {/* Practice Task Section */}
        {currentLesson.practice_task && (
          <div className="cl-section cl-practice-section">
            <div className="cl-section-header">
              <i className="fas fa-pencil-alt"></i>
              <h3>Practice And Reflection</h3>
            </div>
            <div className="cl-section-body" dangerouslySetInnerHTML={{ __html: currentLesson.practice_task }} />
          </div>
        )}

        {/* Related Resources */}
        {resources.length > 0 && (
          <div className="cl-section cl-resources-section">
            <div className="cl-section-header">
              <i className="fas fa-link"></i>
              <h3>Related Resources</h3>
            </div>
            <ul className="cl-resources-list">
              {resources.map(resource => (
                <li key={resource.id}>
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    <i className="fas fa-external-link-alt"></i>
                    {resource.title}
                  </a>
                  <span className="cl-resource-type">{resource.resource_type}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {/* External Reference Links */}
        <div className="cl-section cl-links-section">
          <div className="cl-section-header">
            <i className="fas fa-external-link-alt"></i>
            <h3>Learn More - External References</h3>
          </div>
          <div className="cl-section-body">
            <div className="cl-external-links">
              {externalLinks.map((link, index) => (
                <a 
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`cl-external-link cl-${link.type}`}
                >
                  <i className={link.icon}></i>
                  {link.name}
                </a>
              ))}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="cl-lesson-actions">
          <button
            className="cl-btn-complete"
            onClick={handleCompleteLesson}
            disabled={!currentLesson || completing || currentLesson.is_completed || timerSeconds > 0}
          >
            {completing ? (
              <><i className="fas fa-spinner fa-spin"></i> Completing...</>
            ) : currentLesson.is_completed ? (
              <><i className="fas fa-check-circle"></i> Completed</>
            ) : timerSeconds > 0 ? (
              <><i className="fas fa-clock"></i> Wait for Timer ({formatTimer(timerSeconds)})</>
            ) : (
              <><i className="fas fa-check"></i> Mark as Complete</>
            )}
          </button>
          
          <button
            className="cl-btn-next"
            onClick={handleNextLesson}
            disabled={!currentLesson?.is_completed || !lessons.find(l => l.order_index === currentLesson?.order_index + 1)}
          >
            Next Lesson <i className="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>
    );
  };

  // Render lessons sidebar
  const renderLessonsSidebar = () => (
    <div className="cl-lessons-sidebar">
      <div className="cl-sidebar-header">
        <h3>
          <i className="fas fa-book-open"></i> 
          Course Lessons
        </h3>
        <span className="cl-lesson-count">{completedLessonsCount}/{lessons.length}</span>
      </div>
      
      <div className="cl-lessons-list">
        {lessons.length === 0 ? (
          <div className="cl-no-lessons">
            <i className="fas fa-inbox"></i>
            <p>No lessons available</p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <div
              key={lesson.id}
              className={`cl-lesson-card ${currentLesson?.id === lesson.id ? 'active' : ''} ${lesson.is_locked ? 'locked' : ''} ${lesson.is_completed ? 'completed' : ''}`}
              onClick={() => handleLessonSelect(lesson)}
            >
              <div className="cl-lesson-status-icon">
                {lesson.is_completed ? (
                  <i className="fas fa-check-circle completed"></i>
                ) : lesson.is_locked ? (
                  <i className="fas fa-lock locked"></i>
                ) : (
                  <span className="cl-lesson-number">{lesson.order_index}</span>
                )}
              </div>
              <div className="cl-lesson-info">
                <h4>{lesson.title}</h4>
                <span className="cl-lesson-duration">
                  <i className="fas fa-clock"></i> {lesson.duration_minutes || 5} min
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={username || user?.name || user?.username || "Student"} onLogout={onLogout} user={user} />
          <div className="cl-content">
            <div className="cl-loading">
              <div className="cl-loading-spinner"></div>
              <p>Loading course...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={username || user?.name || user?.username || "Student"} onLogout={onLogout} user={user} />
          <div className="cl-content">
            <div className="cl-error">
              <i className="fas fa-exclamation-circle"></i>
              <p>{error}</p>
              <button className="cl-btn-back" onClick={() => navigate(-1)}>
                <i className="fas fa-arrow-left"></i> Go Back
              </button>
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
        <Topbar username={username || user?.name || user?.username || "Student"} onLogout={onLogout} user={user} />
        <div className="cl-content">
          {/* Course Header */}
          <div className="cl-header">
            <div className="cl-header-content">
              <button className="cl-back-btn" onClick={() => navigate(-1)}>
                <i className="fas fa-arrow-left"></i> Back to Courses
              </button>
              <h1 className="cl-hero-title">{course?.title || 'Course Learning'}</h1>
              {course?.description && <p className="cl-course-desc">{course.description}</p>}
              
              <div className="cl-course-meta">
                <span className="cl-meta-item">
                  <i className="fas fa-book"></i> {lessons.length} Lessons
                </span>
                {course?.lesson_count && (
                  <span className="cl-meta-item">
                    <i className="fas fa-list"></i> {course.lesson_count} Total
                  </span>
                )}
                <span className="cl-meta-item">
                  <i className="fas fa-clock"></i> 5 min/lesson
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="cl-progress-section">
            <div className="cl-progress-header">
              <span className="cl-progress-label">
                <i className="fas fa-chart-line"></i> Your Progress
              </span>
              <span className="cl-progress-percentage">{progressPercent}%</span>
            </div>
            <div className="cl-progress-track">
              <div className="cl-progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>

          {/* Timer Display - 5 minutes for all lessons */}
          <div className={`cl-timer-section ${timerWarning ? 'warning' : ''}`}>
            <div className="cl-timer-wrapper">
              <div className="cl-timer-icon">
                <i className="fas fa-clock"></i>
              </div>
              <div>
                <div className="cl-timer-label">Lesson Time Remaining</div>
                <div className="cl-timer-value">{formatTimer(timerSeconds)}</div>
              </div>
            </div>
            {timerWarning && <span className="cl-timer-hint">Hurry up! Less than 30 seconds left</span>}
          </div>

          {/* Main Content Area */}
          <div className="cl-main-container">
            {/* Sidebar with lessons */}
            {renderLessonsSidebar()}
            
            {/* Content Area */}
            <div className="cl-content-area">
              {renderLessonContent()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseLearning;
