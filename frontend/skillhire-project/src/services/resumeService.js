const API_BASE_URL = 'http://localhost:8000';

const getAuthToken = () => {
  const user = localStorage.getItem('user');
  if (user) {
    try {
      const parsed = JSON.parse(user);
      return parsed.token || parsed.access;
    } catch (e) {
      console.error('Failed to parse user token:', e);
      return null;
    }
  }
  return null;
};

const apiCall = async (endpoint, method = 'GET', data = null) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (data && method !== 'GET') {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || error.error || `HTTP Error ${response.status}`);
    }
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};

export const resumeService = {
  // Get all resumes for current user
  getResumes: async () => {
    return await apiCall('/api/resume/list/');
  },
  
  // Get single resume by ID
  getResume: async (id) => {
    return await apiCall(`/api/resume/${id}/`);
  },
  
  // Create new resume
  createResume: async (data) => {
    return await apiCall('/api/resume/save/', 'POST', data);
  },
  
  // Update existing resume
  updateResume: async (id, data) => {
    return await apiCall(`/api/resume/${id}/`, 'PUT', data);
  },
  
  // Partially update resume
  patchResume: async (id, data) => {
    return await apiCall(`/api/resume/${id}/`, 'PATCH', data);
  },
  
  // Delete resume
  deleteResume: async (id) => {
    return await apiCall(`/api/resume/delete/${id}/`, 'DELETE');
  },
  
  // Generate PDF for resume
  generatePDF: async (id) => {
    return await apiCall(`/api/resume/${id}/generate-pdf/`, 'POST');
  },
  
  // Download PDF file
  downloadPDF: (id) => {
    const token = getAuthToken();
    const url = `${API_BASE_URL}/api/resume/${id}/download/`;
    
    // Open in new tab with auth header
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `resume_${id}.pdf`);
    link.style.display = 'none';
    
    // Add token to URL as query param for download
    if (token) {
      link.href = `${url}?token=${token}`;
    }
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
  
  // Auto-populate resume from user profile
  autoPopulate: async () => {
    return await apiCall('/api/resume/auto-populate/', 'POST');
  },
  
  // Get available templates
  getTemplates: async () => {
    return await apiCall('/api/resume-templates/');
  },
};

export default resumeService;
