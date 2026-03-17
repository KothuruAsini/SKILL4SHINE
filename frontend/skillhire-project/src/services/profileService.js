const API_BASE_URL = 'http://localhost:8000';

const getUserData = () => {
  const user = localStorage.getItem('user');
  if (user) {
    try {
      return JSON.parse(user);
    } catch (e) {
      console.error('Failed to parse user data:', e);
      return null;
    }
  }
  return null;
};

const getAuthToken = () => {
  const user = getUserData();
  return user?.token || user?.access || null;
};

// Validation utilities
export const validateFile = {
  // Validate image file
  image: (file) => {
    const errors = [];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      errors.push('Invalid file type. Please upload JPG, PNG, GIF, or WebP image.');
    }

    if (file.size > maxSize) {
      errors.push('Image size must be less than 5MB.');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  // Validate resume file
  resume: (file) => {
    const errors = [];
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      errors.push('Invalid file type. Please upload PDF, DOC, or DOCX file.');
    }

    if (file.size > maxSize) {
      errors.push('Resume file size must be less than 10MB.');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  // Validate image dimensions
  imageDimensions: (file, minWidth = 0, minHeight = 0, maxWidth = 4096, maxHeight = 4096) => {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const errors = [];

        if (img.width < minWidth || img.height < minHeight) {
          errors.push(`Image must be at least ${minWidth}x${minHeight} pixels.`);
        }

        if (img.width > maxWidth || img.height > maxHeight) {
          errors.push(`Image must be no larger than ${maxWidth}x${maxHeight} pixels.`);
        }

        resolve({
          valid: errors.length === 0,
          errors,
          width: img.width,
          height: img.height
        });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({
          valid: false,
          errors: ['Failed to load image.']
        });
      };

      img.src = url;
    });
  }
};

// API calls with file upload support
const apiCallWithFile = async (endpoint, method = 'POST', file = null, additionalData = {}) => {
  const userData = getUserData();
  const token = getAuthToken();
  console.log('User Data for upload:', userData);
  
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  }

  // Add user identification
  if (userData?.id) {
    formData.append('user_id', userData.id);
    console.log('Adding user_id:', userData.id);
  }
  if (userData?.username) {
    formData.append('username', userData.username);
    console.log('Adding username:', userData.username);
  }

  // Add additional data fields
  Object.keys(additionalData).forEach(key => {
    formData.append(key, additionalData[key]);
  });

  const config = {
    method,
    headers,
    body: formData,
  };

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

const apiCall = async (endpoint, method = 'GET', data = null) => {
  const userData = getUserData();
  const token = getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
  };
  
  // Add authentication token
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  // Add user identification to data (only if valid)
  if (data && userData) {
    data = {
      ...data,
      username: userData.username,
    };
    // Only add user_id if it's a valid number
    if (userData.id && typeof userData.id === 'number') {
      data.user_id = userData.id;
    }
  } else if (!data && userData) {
    data = {
      username: userData.username,
    };
    if (userData.id && typeof userData.id === 'number') {
      data.user_id = userData.id;
    }
  }

  if (data && method !== 'GET') {
    config.body = JSON.stringify(data);
  }

  // Add user params to GET requests
  if (method === 'GET' && userData) {
    const url = new URL(`${API_BASE_URL}${endpoint}`);
    // Only add user_id if it's valid
    if (userData.id && typeof userData.id === 'number') {
      url.searchParams.append('user_id', userData.id);
    }
    if (userData.username) {
      url.searchParams.append('username', userData.username);
    }
    endpoint = url.pathname + url.search;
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

export const profileService = {
  // Upload profile avatar
  uploadAvatar: async (file) => {
    // Validate image
    const validation = validateFile.image(file);
    if (!validation.valid) {
      throw new Error(validation.errors.join(' '));
    }

    // Validate dimensions (min 200x200, max 2048x2048)
    const dimensionValidation = await validateFile.imageDimensions(file, 200, 200, 2048, 2048);
    if (!dimensionValidation.valid) {
      throw new Error(dimensionValidation.errors.join(' '));
    }

    const result = await apiCallWithFile('/api/profile/avatar/', 'POST', file);

    // Normalize server response to return the absolute URL string
    const serverUrl = result?.url || result?.profileImage || result?.avatar || null;
    return serverUrl;
  },

  // Upload profile banner
  uploadBanner: async (file) => {
    // Validate image
    const validation = validateFile.image(file);
    if (!validation.valid) {
      throw new Error(validation.errors.join(' '));
    }

    // Validate dimensions (min 800x200, max 4096x2048)
    const dimensionValidation = await validateFile.imageDimensions(file, 800, 200, 4096, 2048);
    if (!dimensionValidation.valid) {
      throw new Error(dimensionValidation.errors.join(' '));
    }

    const result = await apiCallWithFile('/api/profile/banner/', 'POST', file);
    const serverUrl = result?.url || result?.bannerImage || result?.banner || null;
    return serverUrl;
  },

  // Upload resume file
  uploadResume: async (file) => {
    // Validate resume
    const validation = validateFile.resume(file);
    if (!validation.valid) {
      throw new Error(validation.errors.join(' '));
    }

    return await apiCallWithFile('/api/profile/resume/', 'POST', file);
  },

  // Delete resume - Fixed to match backend URL
  deleteResume: async (resumeId) => {
    return await apiCall('/api/profile/resume/delete/', 'POST', { resume_id: resumeId });
  },

  // Attempt to delete previous avatar on server (optional endpoint)
  deleteAvatar: async (avatarUrl) => {
    if (!avatarUrl) return null;
    const user = getUserData();
    if (!user?.id) return null;

    try {
      return await apiCall(`/api/profile/${user.id}/profile-image/`, 'DELETE');
    } catch (e) {
      console.warn('deleteAvatar failed', e);
      return null;
    }
  },

  // Attempt to delete previous banner on server (optional endpoint)
  deleteBanner: async (bannerUrl) => {
    if (!bannerUrl) return null;
    const user = getUserData();
    if (!user?.id) return null;

    try {
      return await apiCall(`/api/profile/${user.id}/banner-image/`, 'DELETE');
    } catch (e) {
      console.warn('deleteBanner failed', e);
      return null;
    }
  },

  // Update profile data
  updateProfile: async (data) => {
    return await apiCall('/api/profile/', 'PATCH', data);
  },

  // Get profile data
  getProfile: async () => {
    return await apiCall('/api/profile/');
  },

  // Update social links
  updateSocialLinks: async (socialLinks) => {
    return await apiCall('/api/profile/social-links/', 'PATCH', socialLinks);
  },

  // Update skills
  updateSkills: async (skills) => {
    return await apiCall('/api/profile/skills/', 'PATCH', { skills });
  },

  // Add skill
  addSkill: async (skill) => {
    const skillData = typeof skill === 'string' ? { name: skill } : skill;
    return await apiCall('/api/profile/skills/add/', 'POST', skillData);
  },

  // Remove skill
  removeSkill: async (skill) => {
    const skillData = typeof skill === 'string' ? { name: skill } : skill;
    return await apiCall('/api/profile/skills/remove/', 'POST', skillData);
  },
  
  // Work experience CRUD
  addWorkExperience: async (data) => {
    return await apiCall('/api/profile/experience/add/', 'POST', data);
  },
  updateWorkExperience: async (id, data) => {
    return await apiCall(`/api/profile/experience/${id}/update/`, 'PUT', data);
  },
  deleteWorkExperience: async (id) => {
    return await apiCall(`/api/profile/experience/${id}/delete/`, 'DELETE');
  },
  
  // Education CRUD
  addEducation: async (data) => {
    return await apiCall('/api/profile/education/add/', 'POST', data);
  },
  updateEducation: async (id, data) => {
    return await apiCall(`/api/profile/education/${id}/update/`, 'PUT', data);
  },
  deleteEducation: async (id) => {
    return await apiCall(`/api/profile/education/${id}/delete/`, 'DELETE');
  },
  
  // Project CRUD
  addProject: async (data) => {
    return await apiCall('/api/profile/projects/add/', 'POST', data);
  },
  updateProject: async (id, data) => {
    return await apiCall(`/api/profile/projects/${id}/update/`, 'PUT', data);
  },
  deleteProject: async (id) => {
    return await apiCall(`/api/profile/projects/${id}/delete/`, 'DELETE');
  },
  
  // Certificate CRUD
  addCertificate: async (data) => {
    return await apiCall('/api/profile/certificates/add/', 'POST', data);
  },
  updateCertificate: async (id, data) => {
    return await apiCall(`/api/profile/certificates/${id}/update/`, 'PUT', data);
  },
  deleteCertificate: async (id) => {
    return await apiCall(`/api/profile/certificates/${id}/delete/`, 'DELETE');
  },
  
  // Achievement CRUD
  addAchievement: async (data) => {
    return await apiCall('/api/profile/achievements/add/', 'POST', data);
  },
  updateAchievement: async (id, data) => {
    return await apiCall(`/api/profile/achievements/${id}/update/`, 'PUT', data);
  },
  deleteAchievement: async (id) => {
    return await apiCall(`/api/profile/achievements/${id}/delete/`, 'DELETE');
  },
  
  // Responsibility CRUD
  addResponsibility: async (data) => {
    return await apiCall('/api/profile/responsibilities/add/', 'POST', data);
  },
  updateResponsibility: async (id, data) => {
    return await apiCall(`/api/profile/responsibilities/${id}/update/`, 'PUT', data);
  },
  deleteResponsibility: async (id) => {
    return await apiCall(`/api/profile/responsibilities/${id}/delete/`, 'DELETE');
  },

  // Attachments
  listAttachments: async () => {
    const result = await apiCall('/api/profile/attachments/', 'GET');
    return result?.attachments || [];
  },
  uploadAttachment: async (file, attachmentType = 'general') => {
    return await apiCallWithFile('/api/profile/attachments/upload/', 'POST', file, {
      attachment_type: attachmentType,
    });
  },
  deleteAttachment: async (id) => {
    return await apiCall(`/api/profile/attachments/${id}/delete/`, 'DELETE');
  },
};

export default profileService;
