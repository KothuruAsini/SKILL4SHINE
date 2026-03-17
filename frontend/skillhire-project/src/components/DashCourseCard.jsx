import React from 'react';

const DashCourseCard = ({ course, onFavorite, onEnroll }) => {
  const handleToggleFav = (e) => {
    e.stopPropagation();
    if (onFavorite) onFavorite();
  };

  const handleEnroll = () => {
    if (onEnroll) onEnroll(course.id || course.course_id);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col transition-all hover:shadow-md hover:translate-y-[-2px]">
      <div className="relative aspect-video">
        <img 
          src={course.thumbnail || course.image} 
          alt={course.title || course.name} 
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x225?text=' + (course.title || course.name);
          }}
        />
        <button 
          onClick={handleToggleFav}
          className={`absolute top-2 right-2 p-1.5 bg-white/90 rounded-full transition-colors shadow-sm ${
            course.isFavorite ? 'text-red-500' : 'text-slate-400 hover:text-red-500'
          }`}
        >
          <svg className="w-5 h-5" fill={course.isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
          </svg>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            {course.category || 'Course'}
          </span>
          <div className="flex items-center text-amber-500">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
            <span className="text-xs font-semibold ml-1 text-slate-700">{course.rating || course.average_rating || '4.5'}</span>
          </div>
        </div>

        <h3 className="text-base font-bold text-slate-900 mb-2 line-clamp-2 leading-tight min-h-[3rem]">
          {course.title || course.name}
        </h3>

        <div className="flex items-center space-x-4 text-xs text-slate-500 mb-3">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            {course.modules_count || course.lessons || 0} Lessons
          </div>
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            {course.duration || '4 weeks'}
          </div>
        </div>

        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed flex-1">
          {course.description || course.shortDescription || 'Master this course and boost your skills'}
        </p>

        {course.isEnrolled && (
          <div className="mb-4">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
              <span>PROGRESS</span>
              <span>{course.progress || 0}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${course.progress || 0}%` }}
              ></div>
            </div>
          </div>
        )}

        <button 
          onClick={handleEnroll}
          className="w-full py-2.5 rounded-lg text-sm font-bold transition-all bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]"
        >
          {course.isEnrolled ? 'Continue' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
};

export default DashCourseCard;
