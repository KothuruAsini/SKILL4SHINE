import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home/Home';
import Auth from './pages/Auth/Auth';
import StudentDashboard from './pages/StudentDashboard/StudentDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard/RecruiterDashboard';
import MockInterview from './pages/MockInterview/MockInterview';
import InterviewSession from './pages/InterviewSession/InterviewSession';
import InterviewSystem from './pages/InterviewSystem/InterviewSystem';
import VoiceAssistant from './pages/VoiceAssistant/VoiceAssistant';
import PastInterviews from './pages/PastInterviews/PastInterviews';
import InterviewScheduler from './pages/InterviewScheduler/InterviewScheduler';
import Overview from './pages/Overview/Overview';
import Scheduler from './pages/Scheduler/Scheduler';
import Bank from './pages/Bank/Bank';
import Roadmap from './pages/Roadmap/Roadmap';
import RoadmapDayWise from './pages/Roadmap/RoadmapDayWise';
import RoadmapPracticeQuestions from './pages/Roadmap/RoadmapPracticeQuestions';

import Analytics from './pages/Analytics/Analytics';
import PracticeSession from './pages/PracticeSession/PracticeSession';
import PreviousYearQuestions from './pages/PreviousYearQuestions/PreviousYearQuestions';
import InterviewScore from './pages/InterviewScore/InterviewScore';
import AllCourses from './pages/AllCourses/AllCourses';
import MyCourses from './pages/MyCourses/MyCourses';
import CourseLearning from './pages/CourseLearning/CourseLearning';
import FindJobs from './pages/FindJobs/FindJobs';
import ProfileNew from './pages/Profile/ProfileNew';
import Feedback from './pages/Feedback/Feedback';
import CourseQuiz from './pages/CourseQuiz/CourseQuiz';
import AssessmentCourseQuiz from './pages/Assessment/CourseQuiz';
import AssessmentHistoryPage from './pages/Assessment/AssessmentHistoryPage';
import AssessmentHistoryDetail from './pages/Assessment/AssessmentHistoryDetail';
import QuizHistoryPage from './pages/CourseQuiz/QuizHistoryPage';
import QuizHistoryDetail from './pages/CourseQuiz/QuizHistoryDetail';
import ResumeCoverLetter from './pages/ResumeCoverLetter/ResumeCoverLetter';
import ResumeBuilder from './pages/ResumeBuilder/ResumeBuilder';
import ResumeHistory from './pages/ResumeBuilder/ResumeHistory';
import ResumeGenerator from './pages/ResumeGenerator/ResumeGenerator';
import CoverLetterGenerator from './pages/CoverLetterGenerator/CoverLetterGenerator';
import Payment from './pages/Payment/Payment';
import RecruiterProfile from './pages/RecruiterProfile';
import Candidates from './pages/recruiter/Candidates';
import RecruiterAnalytics from './pages/recruiter/Analytics';
import Pipeline from './pages/recruiter/Pipeline';
import Shortlists from './pages/recruiter/Shortlists';
import Interviews from './pages/recruiter/Interviews';
import Jobs from './pages/recruiter/Jobs';
import Messages from './pages/recruiter/Messages';
import Settings from './pages/recruiter/Settings';

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [postLoginRedirect, setPostLoginRedirect] = useState(null);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Restore user from localStorage on app mount
  useEffect(() => {
    // Check for OAuth callback first
    const params = new URLSearchParams(window.location.search);
    const oauthStatus = params.get('oauth');

    if (oauthStatus === 'success') {
      const userData = {
        username: params.get('username') || '',
        email: params.get('email') || '',
        role: params.get('role') || 'student',
        provider: params.get('provider') || '',
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Show message that email notification was sent
      const providerName = userData.provider.charAt(0).toUpperCase() + userData.provider.slice(1);
      alert(`Successfully logged in with ${providerName}!\n\nA confirmation email has been sent to:\n${userData.email}`);
      
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (oauthStatus === 'error') {
      const errorMessage = params.get('message') || 'Social login failed';
      console.error('OAuth error:', errorMessage);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error('Failed to parse stored user:', error);
          localStorage.removeItem('user');
        }
      }
    }
    setIsLoading(false);
  }, []);

  // Apply the theme class to the body tag
  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, [isDarkMode]);

  const handleAuth = (mode, redirectPath) => {
    if (mode === 'login' && user) {
      const target = user.role === 'recruiter' ? '/recruiter/dashboard' : '/student/dashboard';
      window.location.assign(target);
      return;
    }
    setAuthMode(mode);
    setShowAuth(true);
    if (redirectPath) {
      setPostLoginRedirect(redirectPath);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuth(false);
    if (postLoginRedirect) {
      const target = postLoginRedirect;
      setPostLoginRedirect(null);
      window.location.assign(target);
      return;
    }
    if (window.location.pathname === '/home' || window.location.pathname === '/') {
      const target = userData?.role === 'recruiter' ? '/recruiter/dashboard' : '/student/dashboard';
      window.location.assign(target);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <Router>
      <div className="App">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <p>Loading...</p>
          </div>
        ) : (
          <Routes>
          {/* Public Routes */}
          <Route 
            path="/" 
            element={
              user ? (
                <Navigate to={user.role === 'student' ? '/student/dashboard' : '/recruiter/dashboard'} replace />
              ) : (
                <>
                  <Home onAuth={handleAuth} user={user} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
                  {showAuth && (
                    <Auth 
                      onClose={() => setShowAuth(false)} 
                      onLoginSuccess={handleLoginSuccess}
                      initialPage={authMode}
                    />
                  )}
                </>
              )
            } 
          />

          <Route
            path="/home"
            element={
              <>
                <Home onAuth={handleAuth} user={user} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
                {showAuth && (
                  <Auth 
                    onClose={() => setShowAuth(false)} 
                    onLoginSuccess={handleLoginSuccess}
                    initialPage={authMode}
                  />
                )}
              </>
            }
          />

          {/* Student Routes */}
          <Route 
            path="/student/dashboard" 
            element={
              user && user.role === 'student' ? (
                <StudentDashboard user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/student/analytics" 
            element={
              user && user.role === 'student' ? (
                <Analytics user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route
            path="/student/interview-prep"
            element={
              user && user.role === 'student' ? (
                <Navigate to="/student/scheduler" replace />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/quiz/:courseId"
            element={
              user && user.role === 'student' ? (
                <CourseQuiz />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/assessment/:courseId"
            element={
              user && user.role === 'student' ? (
                <AssessmentCourseQuiz />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/quiz/:resultId/details"
            element={
              user && user.role === 'student' ? (
                <QuizHistoryDetail />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/quiz-history"
            element={
              user && user.role === 'student' ? (
                <QuizHistoryPage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/assessment-history"
            element={
              user && user.role === 'student' ? (
                <AssessmentHistoryPage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/assessment-history/:attemptId"
            element={
              user && user.role === 'student' ? (
                <AssessmentHistoryDetail />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/mock-interview"
            element={
              user && user.role === 'student' ? (
                <MockInterview user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/interview-session"
            element={
              user && user.role === 'student' ? (
                <InterviewSession />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/interview-system"
            element={
              user && user.role === 'student' ? (
                <InterviewSystem user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/voice-assistant"
            element={
              user && user.role === 'student' ? (
                <VoiceAssistant user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/scheduler"
            element={
              user && user.role === 'student' ? (
                <InterviewScheduler user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/overview"
            element={
              user && user.role === 'student' ? (
                <Overview user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/schedule"
            element={
              user && user.role === 'student' ? (
                <Scheduler user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/bank"
            element={
              user && user.role === 'student' ? (
                <Bank user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/roadmap"
            element={
              user && user.role === 'student' ? (
                <Roadmap user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/roadmap/day-wise"
            element={
              user && user.role === 'student' ? (
                <RoadmapDayWise user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/roadmap/practice"
            element={
              user && user.role === 'student' ? (
                <RoadmapPracticeQuestions user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/analytics"
            element={
              user && user.role === 'student' ? (
                <Analytics user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/practice"
            element={
              user && user.role === 'student' ? (
                <PracticeSession user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/previous-questions"
            element={
              user && user.role === 'student' ? (
                <PreviousYearQuestions user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/interview-score"
            element={
              user && user.role === 'student' ? (
                <InterviewScore user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/courses"
            element={
              user && user.role === 'student' ? (
                <AllCourses user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/my-courses"
            element={
              user && user.role === 'student' ? (
                <MyCourses user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/course/:courseId/learn"
            element={
              user && user.role === 'student' ? (
                <CourseLearning user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/jobs"
            element={
              user && user.role === 'student' ? (
                <FindJobs user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/payment"
            element={
              user && user.role === 'student' ? (
                <Payment user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route 
            path="/student/history" 
            element={
              user && user.role === 'student' ? (
                <PastInterviews user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/student/past-interviews" 
            element={
              user && user.role === 'student' ? (
                <PastInterviews user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route
            path="/student/resume"
            element={
              user && user.role === 'student' ? (
                <ResumeCoverLetter user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/resume/builder"
            element={
              user && user.role === 'student' ? (
                <ResumeBuilder user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/resume/history"
            element={
              user && user.role === 'student' ? (
                <ResumeHistory user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/resume/generator"
            element={
              user && user.role === 'student' ? (
                <ResumeGenerator user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/student/cover-letter/generator"
            element={
              user && user.role === 'student' ? (
                <CoverLetterGenerator user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route 
            path="/student/profile" 
            element={
              user && user.role === 'student' ? (
                <ProfileNew user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />

          {/* Interview Profile Route - Same as Student Profile */}
          <Route 
            path="/interview/profile" 
            element={
              user && user.role === 'student' ? (
                <ProfileNew user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />



          <Route
            path="/feedback"
            element={
              user ? (
                <Feedback user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* Recruiter Routes */}
          <Route 
            path="/recruiter/dashboard" 
            element={
              user && user.role === 'recruiter' ? (
                <RecruiterDashboard user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/profile" 
            element={
              user && user.role === 'recruiter' ? (
                <RecruiterProfile user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/candidates" 
            element={
              user && user.role === 'recruiter' ? (
                <Candidates user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/analytics" 
            element={
              user && user.role === 'recruiter' ? (
                <RecruiterAnalytics user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/pipeline" 
            element={
              user && user.role === 'recruiter' ? (
                <Pipeline user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/shortlists" 
            element={
              user && user.role === 'recruiter' ? (
                <Shortlists user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/interviews" 
            element={
              user && user.role === 'recruiter' ? (
                <Interviews user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/jobs" 
            element={
              user && user.role === 'recruiter' ? (
                <Jobs user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/messages" 
            element={
              user && user.role === 'recruiter' ? (
                <Messages user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          <Route 
            path="/recruiter/settings" 
            element={
              user && user.role === 'recruiter' ? (
                <Settings user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        )}
      </div>
    </Router>
  );
}

export default App;
