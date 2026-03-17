import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

const getAuthToken = () => {
  const directToken =
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken');

  if (directToken) {
    return directToken;
  }

  try {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) return '';
    const parsed = JSON.parse(rawUser);
    return parsed?.token || parsed?.access || parsed?.accessToken || '';
  } catch {
    return '';
  }
};

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add auth token interceptor
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  console.log('[DEBUG] Auth token used for recruiterApi:', token); // Debug log
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export const recruiterApi = {
  // Dashboard stats
  getDashboardStats: () => api.get('/recruiter/dashboard-stats/'),
  
  // Candidates
  getCandidates: (params) => api.get('/recruiter/candidates/', { params }),
  getCandidateProfile: (id) => api.get(`/recruiter/candidate/${id}/`),
  
  // Interviews
  getCandidateInterviews: (id) => api.get(`/recruiter/candidate/${id}/interviews/`),
  
  // Resumes
  getCandidateResumes: (id) => api.get(`/recruiter/candidate/${id}/resumes/`),
  
  // Job Applications
  getCompanyJobApps: () => api.get('/recruiter/company-job-apps/'),
  
  // Shortlists
  toggleShortlist: (candidateId) => api.post('/recruiter/shortlist-toggle/', { candidate_id: candidateId }),
  
  // Pipeline
  getPipeline: () => api.get('/recruiter/pipeline/'),
  updatePipelineStage: (data) => api.post('/recruiter/pipeline/', data),
  
  // Analytics
  getCourseAnalytics: () => api.get('/recruiter/course-analytics/'),
  getCandidateAssessments: (id) => api.get(`/recruiter/candidate/${id}/assessments/`),
  getAnalyticsCharts: () => api.get('/recruiter/analytics-charts/'),
  
  // Company
  createCompany: (data) => api.post('/recruiter/create-company/', data),
  
  // Activity
  logActivity: (data) => api.post('/recruiter/log-activity/', data),
  
  // Messages
  getMessagingThreads: () => api.get('/recruiter/messaging-threads/'),
  getThreadMessages: (threadId) => api.get(`/recruiter/messages/${threadId}/`),
  sendMessage: (threadId, data) => api.post(`/recruiter/messages/${threadId}/send/`, data),
  
  // Jobs
  getRecruiterJobs: () => api.get('/recruiter/jobs/'),
  createJob: (data) => api.post('/recruiter/create-job/', data),
  updateJob: (jobId, data) => api.put(`/recruiter/jobs/${jobId}/`, data),
  deleteJob: (jobId) => api.delete(`/recruiter/jobs/${jobId}/delete/`),
  
  // Schedules
  getInterviewSchedules: () => api.get('/recruiter/interview-schedules/'),
  createInterviewSchedule: (data) => api.post('/recruiter/interview-schedules/', data),
  
  // Settings & Profile
  getRecruiterSettings: () => api.get('/recruiter/settings/'),
  updateRecruiterSettings: (data) => api.put('/recruiter/settings/', data),
  getRecruiterProfile: () => api.get('/recruiter/profile/'),
  updateRecruiterProfile: (data) => api.put('/recruiter/profile/', data),
  // Avatar upload
  uploadRecruiterAvatar: (formData) => api.post('/recruiter/upload-avatar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};


// Error handling utility
export const handleApiError = (error) => {
  console.error('API Error:', error);
  if (error.response?.status === 401) {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/';
  }
  return null;
};

export default api;

