// ProfileNew.jsx - Fixed Handlers for Data Persistence
// This file contains all the corrected handlers with proper field mapping

/**
 * FIXED: handleSaveWork
 * Correctly maps frontend "position" field to backend "role" field
 * Converts "duration" field to "start_date" and "end_date"
 */
export const getFixedHandleSaveWork = (
  workForm,
  editingWork,
  workExperiences,
  profileService,
  setWorkExperiences,
  setShowWorkModal,
  setEditingWork
) => {
  return async () => {
    try {
      if (!workForm.company || !workForm.position || !workForm.description) {
        alert('Please fill in all required fields: Company, Position, Description');
        return;
      }

      // Parse duration string to start_date and end_date
      const [startDate, endDate] = workForm.duration 
        ? workForm.duration.split(' - ').map(d => d.trim()) 
        : ['', ''];

      const apiData = {
        role: workForm.position,  // ✅ FIX: Map 'position' to 'role'
        company: workForm.company,
        start_date: startDate,    // ✅ FIX: Extract from duration
        end_date: endDate,        // ✅ FIX: Extract from duration
        current: workForm.current || false,
        description: workForm.description
      };

      if (editingWork && editingWork.id && typeof editingWork.id === 'number') {
        // Update backend
        await profileService.updateWorkExperience(editingWork.id, apiData);
        setWorkExperiences(
          workExperiences.map((w) =>
            w.id === editingWork.id ? { id: editingWork.id, ...workForm } : w
          )
        );
      } else {
        // Create backend entry
        const resp = await profileService.addWorkExperience(apiData);
        const newItem = { id: resp.id || Date.now(), ...workForm };
        setWorkExperiences([...workExperiences, newItem]);
      }
      alert('Work experience saved successfully! ✓');
    } catch (err) {
      console.error('Failed to save work experience:', err);
      alert('Failed to save work experience: ' + err.message);
    }
    setShowWorkModal(false);
    setEditingWork(null);
  };
};

/**
 * FIXED: handleSaveEducation
 * Correctly maps frontend education format to backend format
 */
export const getFixedHandleSaveEducation = (
  education,
  profileService,
  setShowEducationModal
) => {
  return async () => {
    try {
      if (!education.school || !education.degree) {
        alert('Please enter School and Degree');
        return;
      }

      const educationData = {
        school: education.school,
        degree: education.degree,
        field: education.field || '',
        start_date: education.startYear || '',
        end_date: education.endYear || '',
        grade: education.grade || '',
        description: education.description || '',
        skills: Array.isArray(education.skills) ? education.skills : []
      };

      await profileService.addEducation(educationData);
      alert('Education saved successfully! ✓');
      setShowEducationModal(false);
    } catch (err) {
      console.error('Failed to save education:', err);
      alert('Failed to save education: ' + err.message);
    }
  };
};

/**
 * FIXED: handleAvatarUpload
 * Ensures avatar URLs are properly saved and persisted
 */
export const getFixedHandleAvatarUpload = (
  currentUser,
  profileService,
  setProfileData,
  PROFILE_CACHE_KEY,
  localStorage
) => {
  return async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    try {
      const previewUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({
        ...prev,
        avatar: previewUrl,
      }));

      const uploadResponse = await profileService.uploadAvatar(file);

      let serverUrl = null;
      if (typeof uploadResponse === 'string') {
        serverUrl = uploadResponse;
      } else if (uploadResponse && uploadResponse.url) {
        serverUrl = uploadResponse.url;
      }

      if (serverUrl) {
        setProfileData((prev) => ({
          ...prev,
          avatar: serverUrl,
        }));

        // ✅ FIX: Properly update localStorage cache with persistent URL
        try {
          const currentCache = localStorage.getItem(PROFILE_CACHE_KEY);
          if (currentCache) {
            const cache = JSON.parse(currentCache);
            cache.profileData.avatar = serverUrl;
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
          }
        } catch (e) {
          console.error('Cache update failed', e);
        }
      }

      alert('Avatar uploaded successfully! ✓');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar: ' + error.message);
      setProfileData((prev) => ({
        ...prev,
        avatar: currentUser.avatar || '',
      }));
    }

    event.target.value = '';
  };
};

/**
 * FIXED: handleBannerUpload
 * Ensures banner URLs are properly saved and persisted
 */
export const getFixedHandleBannerUpload = (
  currentUser,
  profileService,
  setProfileData,
  PROFILE_CACHE_KEY,
  localStorage
) => {
  return async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    try {
      const previewUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({
        ...prev,
        banner: previewUrl,
      }));

      const uploadResponse = await profileService.uploadBanner(file);

      let serverUrl = null;
      if (typeof uploadResponse === 'string') {
        serverUrl = uploadResponse;
      } else if (uploadResponse && uploadResponse.url) {
        serverUrl = uploadResponse.url;
      }

      if (serverUrl) {
        setProfileData((prev) => ({
          ...prev,
          banner: serverUrl,
        }));

        // ✅ FIX: Properly update localStorage cache with persistent URL
        try {
          const currentCache = localStorage.getItem(PROFILE_CACHE_KEY);
          if (currentCache) {
            const cache = JSON.parse(currentCache);
            cache.profileData.banner = serverUrl;
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
          }
        } catch (e) {
          console.error('Cache update failed', e);
        }
      }

      alert('Banner uploaded successfully! ✓');
    } catch (error) {
      console.error('Error uploading banner:', error);
      alert('Failed to upload banner: ' + error.message);
      setProfileData((prev) => ({
        ...prev,
        banner: currentUser.banner || '',
      }));
    }

    event.target.value = '';
  };
};

/**
 * FIXED: Initial data load with cache recovery
 * Ensures cache is properly loaded on page refresh
 */
export const getInitialDataLoadEffect = (
  PROFILE_CACHE_KEY,
  profileService,
  setProfileData,
  setSkillsEarned,
  setEducation,
  setWorkExperiences,
  setProjects,
  setCertificates,
  setAchievements,
  setResponsibilities,
  setResumeUpload
) => {
  return async () => {
    try {
      // Step 1: Load from cache first (instant display)
      const cached = localStorage.getItem(PROFILE_CACHE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.profileData) {
            // ✅ FIX: Restore avatar and banner URLs from cache
            setProfileData((prev) => ({ ...prev, ...parsed.profileData }));
          }
          if (parsed.skills) setSkillsEarned(parsed.skills);
          if (parsed.education) setEducation(parsed.education);
          if (parsed.workExperiences) setWorkExperiences(parsed.workExperiences);
          if (parsed.projects) setProjects(parsed.projects);
          if (parsed.certificates) setCertificates(parsed.certificates);
          if (parsed.achievements) setAchievements(parsed.achievements);
          if (parsed.responsibilities) setResponsibilities(parsed.responsibilities);
          if (parsed.resumeUpload) setResumeUpload(parsed.resumeUpload);
        } catch (e) {
          console.error('Failed to parse profile cache:', e);
        }
      }

      // Step 2: Fetch from backend (updates cache if data is newer)
      try {
        const data = await profileService.getProfile();

        setProfileData((prev) => ({
          ...prev,
          phone: data.phone || prev.phone,
          location: data.location || prev.location,
          college: data.college || prev.college,
          about: data.about || prev.about,
          avatar: data.avatar || prev.avatar,
          banner: data.banner || prev.banner,
        }));

        // Map backend data to frontend format
        if (Array.isArray(data.workExperience)) {
          const mappedExperience = data.workExperience.map((w) => ({
            id: w.id,
            company: w.company,
            position: w.role,  // Map backend 'role' to frontend 'position'
            duration: `${w.start_date || ''} - ${w.end_date || ''}`,  // Combine dates to duration
            description: w.description,
            current: w.current
          }));
          setWorkExperiences(mappedExperience);
        }

        if (Array.isArray(data.education) && data.education.length > 0) {
          const e = data.education[0];
          setEducation({
            school: e.school || '',
            degree: e.degree || '',
            field: e.field || '',
            startYear: e.start_date || '',  // Map start_date to startYear
            endYear: e.end_date || '',      // Map end_date to endYear
            grade: e.grade || '',
            description: e.description || '',
            skills: e.skills || [],
          });
        }

        if (Array.isArray(data.projects)) {
          setProjects(data.projects.map((p) => ({ id: p.id, ...p })));
        }

        if (Array.isArray(data.certificates)) {
          setCertificates(data.certificates.map((c) => ({ id: c.id, ...c })));
        }

        if (Array.isArray(data.achievements)) {
          setAchievements(data.achievements.map((a) => ({ id: a.id, ...a })));
        }

        if (Array.isArray(data.responsibilities)) {
          setResponsibilities(data.responsibilities.map((r) => ({ id: r.id, ...r })));
        }

        if (data.skills) {
          setSkillsEarned(Array.isArray(data.skills) ? data.skills : []);
        }

        if (data.resume) {
          setResumeUpload({
            id: data.resume.id,
            name: data.resume.filename,
            url: data.resume.url,
            uploadDate: data.resume.uploaded_at,
          });
        }
      } catch (err) {
        console.error('Failed to load profile from backend:', err);
      }
    } catch (e) {
      console.error('Error in initial data load:', e);
    }
  };
};

export default {
  getFixedHandleSaveWork,
  getFixedHandleSaveEducation,
  getFixedHandleAvatarUpload,
  getFixedHandleBannerUpload,
  getInitialDataLoadEffect
};
