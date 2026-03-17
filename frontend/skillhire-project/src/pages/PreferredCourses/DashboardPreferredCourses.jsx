import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import DashCourseCard from '../../components/DashCourseCard';
import DashStatsCard from '../../components/DashStatsCard';
import { coursesApi } from '../../utils/coursesApi';

const DashboardPreferredCourses = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await coursesApi.getCourses();
        // Filter only preferred/favorite courses
        const preferredCourses = data.filter(course => course.isFavorite);
        setCourses(preferredCourses);
        
        // Generate stats for preferred courses
        const generatedStats = [
          {
            label: 'Preferred Courses',
            value: preferredCourses.length,
            icon: <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.172 2.172a4 4 0 015.656 0l2.828 2.828a1 1 0 01-1.414 1.414l-2.828-2.828a2 2 0 00-2.828 0l-2.828 2.828a2 2 0 100 2.828l.586-.586a1 1 0 10-1.414-1.414l-.586.586a4 4 0 000-5.656zm5.656 9.172a1 1 0 01-1.414 1.414l-2.828-2.828a2 2 0 00-2.828 0l-2.828 2.828a1 1 0 01-1.414-1.414l2.828-2.828a4 4 0 015.656 0l2.828 2.828z"></path></svg>,
            color: 'bg-red-100'
          },
          {
            label: 'Avg Rating',
            value: preferredCourses.length > 0 
              ? (preferredCourses.reduce((sum, c) => sum + c.rating, 0) / preferredCourses.length).toFixed(1)
              : '0.0',
            icon: <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>,
            color: 'bg-amber-100'
          },
          {
            label: 'Categories',
            value: new Set(preferredCourses.map(c => c.category)).size,
            icon: <svg className="w-6 h-6 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 0010.586 5H8a2 2 0 00-2 2v4a2 2 0 002 2zm6-10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>,
            color: 'bg-cyan-100'
          },
          {
            label: 'Ready to Learn',
            value: preferredCourses.filter(c => !c.isEnrolled).length,
            icon: <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m0 0h6"></path></svg>,
            color: 'bg-emerald-100'
          }
        ];
        setStats(generatedStats);
      } catch (error) {
        console.error('Error loading courses:', error);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  const handleToggleFavorite = async (id) => {
    const updated = await coursesApi.toggleFavorite(id);
    setCourses(updated.filter(c => c.isFavorite));
  };

  const handleEnroll = async (id) => {
    if (!courses.find(c => c.id === id)?.isEnrolled) {
      await coursesApi.enroll(id);
    }
    navigate(`/student/my-courses`);
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar user={user} onLogout={onLogout} />
        <div className="flex-1 flex flex-col">
          <Topbar user={user} onLogout={onLogout} />
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar user={user} onLogout={onLogout} />
      <div className="flex-1 flex flex-col bg-slate-50">
        <Topbar user={user} onLogout={onLogout} />
        <main className="flex-1 overflow-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header Section */}
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">Your Learning Path</p>
                <h1 className="text-3xl lg:text-4xl font-black text-slate-900 mb-2">Preferred Courses</h1>
                <p className="text-slate-600 text-sm max-w-2xl">
                  Courses you've saved for later. Curated based on your interests and career goals. 
                  Start learning whenever you're ready and track your progress through your entire journey.
                </p>
              </div>
            </section>

            {/* Stats Section */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, idx) => (
                <DashStatsCard key={idx} {...stat} />
              ))}
            </section>

            {/* Courses Section */}
            {courses.length > 0 ? (
              <section>
                <div className="mb-6 border-b border-slate-200 pb-4">
                  <h2 className="text-2xl font-black text-slate-900 mb-1">
                    Your Wishlist ({courses.length})
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">
                    All courses carefully selected by you
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {courses.map(course => (
                    <DashCourseCard 
                      key={course.id} 
                      course={course}
                      onFavorite={() => handleToggleFavorite(course.id)}
                      onEnroll={handleEnroll}
                    />
                  ))}
                </div>
              </section>
            ) : (
              <section className="bg-white p-12 lg:p-20 rounded-2xl border-2 border-dashed border-slate-200 text-center flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">No Preferred Courses Yet</h3>
                <p className="text-slate-500 font-medium mb-8 max-w-md">
                  Start exploring courses and save them to your preferences. Your wishlist will help you organize your learning goals.
                </p>
                <a 
                  href="/student/all-courses"
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  Explore All Courses
                </a>
              </section>
            )}

            {/* Browse More Section */}
            {courses.length > 0 && (
              <section className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl border border-blue-200 p-8 lg:p-12 text-center">
                <svg className="w-16 h-16 text-blue-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Discover More Courses</h3>
                <p className="text-slate-600 mb-6 max-w-md mx-auto">
                  Explore thousands of new courses across Web Development, Data Structures, and AI.
                </p>
                <a 
                  href="/student/all-courses"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 hover:shadow-lg transition-all"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Browse All Courses
                </a>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPreferredCourses;
