import { COURSES as INITIAL_COURSES } from './coursesConstants';

const DB_KEY = 'skillhire_courses_db_v1';

// Initialize the "Database" if it doesn't exist
const initDB = () => {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse DB", e);
    }
  }
  
  const initialState = {
    courses: INITIAL_COURSES.map(c => ({
      ...c,
      completedLessonIds: [] // Track individual lesson completions
    }))
  };
  localStorage.setItem(DB_KEY, JSON.stringify(initialState));
  return initialState;
};

const saveDB = (state) => {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
};

export const coursesApi = {
  // GET all courses
  getCourses: async () => {
    const db = initDB();
    return db.courses;
  },

  // GET course by ID
  getCourseById: async (id) => {
    const db = initDB();
    return db.courses.find(c => c.id === id);
  },

  // POST Toggle Favorite
  toggleFavorite: async (id) => {
    const db = initDB();
    db.courses = db.courses.map(c => 
      c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
    );
    saveDB(db);
    return db.courses;
  },

  // POST Enroll
  enroll: async (id) => {
    const db = initDB();
    let updatedCourse;
    db.courses = db.courses.map(c => {
      if (c.id === id) {
        updatedCourse = { ...c, isEnrolled: true, status: 'Ongoing', progress: c.progress || 0 };
        return updatedCourse;
      }
      return c;
    });
    saveDB(db);
    return updatedCourse;
  },

  // POST Update Progress
  completeLesson: async (courseId, sectionId, lessonTitle) => {
    const db = initDB();
    let updatedCourse;
    db.courses = db.courses.map(c => {
      if (c.id === courseId) {
        const completedIds = c.completedLessonIds || [];
        const lessonKey = `${sectionId}-${lessonTitle}`;
        
        if (!completedIds.includes(lessonKey)) {
          completedIds.push(lessonKey);
        }
        
        // Calculate new progress percentage
        const totalLessons = c.curriculum?.reduce((acc, sec) => acc + sec.content.length, 0) || 1;
        const newProgress = Math.min(100, Math.round((completedIds.length / totalLessons) * 100));
        
        updatedCourse = { 
          ...c, 
          completedLessonIds: completedIds, 
          progress: newProgress,
          status: newProgress === 100 ? 'Completed' : 'Ongoing'
        };
        return updatedCourse;
      }
      return c;
    });
    saveDB(db);
    return updatedCourse;
  },

  // GET Dashboard Stats
  getStats: async () => {
    const db = initDB();
    const ongoing = db.courses.filter(c => c.isEnrolled && c.status === 'Ongoing').length;
    const completed = db.courses.filter(c => c.isEnrolled && c.status === 'Completed').length;
    const totalHours = db.courses.reduce((acc, c) => {
      if (c.isEnrolled) {
        const hours = parseInt(c.duration) || 0;
        return acc + (hours * (c.progress || 0) / 100);
      }
      return acc;
    }, 0);

    return {
      ongoing,
      completed,
      totalHours: `${Math.round(totalHours)}h`
    };
  }
};
