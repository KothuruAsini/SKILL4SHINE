import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfileNew.css";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import StreakCalendar from "../../components/StreakCalendar";
import resumeService from "../../services/resumeService";
import profileService from "../../services/profileService";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Download,
  Github,
  Linkedin,
  Globe,
  Book,
  Briefcase,
  Award,
  FileText,
  Calendar,
  Sparkles,
  Trophy,
  Upload,
} from "lucide-react";

const ProfileNew = ({ user, onLogout, onUpdateUser, onNavigateToResume, onNavigateToEnhance }) => {
  const navigate = useNavigate();
  const emptyUser = {
    username: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    avatar: "",
    banner: "",
    role: "student",
  };

  const currentUser = user || emptyUser;
  const PROFILE_CACHE_KEY = 'profile_cache_v1';
  const API_BASE_URL = window.__API_BASE__ || 'http://localhost:8000';

  const normalizeImageUrl = (url) => {
    if (!url) return '';
    // If it's already a full URL or data/blob URL, return as is
    if (/^(https?:)?\/\//.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
    
    const origin = window.__API_BASE__ || window.location.origin;
    
    // If it starts with /, prepend origin
    if (url.startsWith('/')) return origin + url;
    
    // If it's just a filename or relative path, prepend /media/
    if (!url.startsWith('/')) {
      return origin + '/media/' + url;
    }
    
    return origin + '/' + url;
  };

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    username: currentUser.username || "",
    email: currentUser.email || "",
    phone: currentUser.phone || "",
    location: currentUser.location || "",
    bio: currentUser.bio || "",
    avatar: currentUser.avatar || "",
    banner: currentUser.banner || "",
    college: "",
    about: "",
  });

  // Resume Builder State
  const [showResumeBuilder, setShowResumeBuilder] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: currentUser.username || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      location: currentUser.location || "",
      website: "",
      linkedin: "",
      github: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
  });

  // Resume Templates
  const resumeTemplates = [
    { id: "classic", name: "Classic Professional", description: "Traditional and professional layout" },
    { id: "modern", name: "Modern Minimal", description: "Clean and contemporary design" },
    { id: "creative", name: "Creative Bold", description: "Eye-catching and unique" },
    { id: "executive", name: "Executive Elite", description: "Corporate and sophisticated" },
  ];

  // Resume Builder State
  const [resumeId, setResumeId] = useState(null);
  const [isSavingResume, setIsSavingResume] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Resume Builder Handlers
  const handleSaveResume = async () => {
    try {
      setIsSavingResume(true);
      
      const resumePayload = {
        title: `${resumeData.personalInfo.fullName}'s Resume`,
        template: selectedTemplate,
        full_name: resumeData.personalInfo.fullName,
        email: resumeData.personalInfo.email,
        phone: resumeData.personalInfo.phone,
        location: resumeData.personalInfo.location,
        website: resumeData.personalInfo.website,
        linkedin: resumeData.personalInfo.linkedin,
        github: resumeData.personalInfo.github,
        summary: resumeData.summary,
        experience_data: workExperiences.map(exp => ({
          company: exp.company,
          position: exp.position,
          duration: exp.duration,
          description: exp.description
        })),
        education_data: education ? [{
          school: education.school,
          degree: education.degree,
          field: education.field,
          startYear: education.startYear,
          endYear: education.endYear,
          grade: education.grade,
          cgpa: education.cgpa
        }] : [],
        skills_data: education?.skills || [],
        projects_data: projects.map(proj => ({
          title: proj.title,
          description: proj.description,
          technologies: proj.technologies,
          link: proj.link
        })),
        certifications_data: certificates.map(cert => ({
          title: cert.title,
          issuer: cert.issuer,
          description: cert.description
        })),
        achievements_data: achievements.map(ach => ({
          title: ach.title,
          description: ach.description
        }))
      };

      let response;
      if (resumeId) {
        response = await resumeService.updateResume(resumeId, resumePayload);
        alert('Resume updated successfully! ✓');
      } else {
        response = await resumeService.createResume(resumePayload);
        setResumeId(response.id);
        alert('Resume saved successfully! ✓');
      }
      
    } catch (error) {
      console.error('Error saving resume:', error);
      alert('Failed to save resume: ' + error.message);
    } finally {
      setIsSavingResume(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      
      const element = document.querySelector('.resume-preview-page');
      if (!element) {
        alert('Resume preview not found. Please make sure the resume is visible.');
        return;
      }

      const filename = resumeData.personalInfo.fullName || 'Resume';
      
      // Method 1: Try html2pdf.js (best quality)
      if (window.html2pdf) {
        try {
          const opt = {
            margin: [10, 10, 10, 10],
            filename: `${filename}_Resume.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
              scale: 2,
              useCORS: true,
              logging: false,
              letterRendering: true
            },
            jsPDF: { 
              unit: 'mm',
              format: 'a4',
              orientation: 'portrait'
            }
          };
          await window.html2pdf().set(opt).from(element).save();
          alert('PDF downloaded successfully! ✓');
          return;
        } catch (error) {
          console.warn('html2pdf failed, trying fallback:', error);
        }
      }
      
      // Method 2: Try jsPDF with html2canvas
      if (window.jspdf && window.html2canvas) {
        try {
          const canvas = await window.html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
          });
          
          const imgData = canvas.toDataURL('image/png');
          const pdf = new window.jspdf.jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
          });
          
          const imgWidth = 210; // A4 width in mm
          const pageHeight = 297; // A4 height in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          let heightLeft = imgHeight;
          let position = 0;
          
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
          
          while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }
          
          pdf.save(`${filename}_Resume.pdf`);
          alert('PDF downloaded successfully! ✓');
          return;
        } catch (error) {
          console.warn('jsPDF failed, trying print fallback:', error);
        }
      }
      
      // Method 3: Browser print to PDF (most reliable)
      alert('PDF will be generated using your browser.\n\nPlease select "Save as PDF" in the print dialog.');
      window.print();
      alert('PDF download initiated! ✓');

    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF: ' + error.message);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePreviewResume = () => {
    const previewElement = document.querySelector('.resume-preview-page');
    if (previewElement) {
      previewElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAutoPopulate = async () => {
    try {
      const populatedData = await resumeService.autoPopulate();
      
      setResumeData(prev => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          fullName: populatedData.full_name || prev.personalInfo.fullName,
          email: populatedData.email || prev.personalInfo.email,
          phone: populatedData.phone || prev.personalInfo.phone,
          location: populatedData.location || prev.personalInfo.location,
        },
        experience: populatedData.experience_data || prev.experience,
        education: populatedData.education_data || prev.education,
        skills: populatedData.skills_data || prev.skills,
        projects: populatedData.projects_data || prev.projects,
        certifications: populatedData.certifications_data || prev.certifications,
        achievements: populatedData.achievements_data || prev.achievements,
      }));

      alert('Profile data loaded successfully! ✓');
    } catch (error) {
      console.error('Error auto-populating:', error);
      alert('Failed to load profile data: ' + error.message);
    }
  };

  // Work Experience State
  const [workExperiences, setWorkExperiences] = useState([]);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [editingWork, setEditingWork] = useState(null);
  const [workForm, setWorkForm] = useState({
    company: "",
    position: "",
    duration: "",
    description: "",
  });

  // Education State
  const [education, setEducation] = useState({
    school: "",
    degree: "",
    field: "",
    startYear: "",
    endYear: "",
    type: "",
    grade: "",
    cgpa: "",
    skills: [],
  });
  const [educations, setEducations] = useState([]);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);

  // Responsibilities State
  const [responsibilities, setResponsibilities] = useState([]);
  const [showResponsibilityModal, setShowResponsibilityModal] = useState(false);
  const [editingResponsibility, setEditingResponsibility] = useState(null);
  const [responsibilityForm, setResponsibilityForm] = useState({
    title: "",
    organization: "",        // Add organization field
    description: "",
    startDate: "",          // Add start_date field
    endDate: "",            // Add end_date field
    current: false,
  });

  // Certificates State
  const [certificates, setCertificates] = useState([]);
  const [showCertModal, setShowCertModal] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState(null);
  const [certForm, setCertForm] = useState({
    title: "",
    description: "",
    issuer: "",
  });

  // Projects State
  const [projects, setProjects] = useState([]);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    technologies: "",
    link: "",
  });

  // Achievements State
  const [achievements, setAchievements] = useState([]);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [achievementForm, setAchievementForm] = useState({
    title: "",
    description: "",
  });

  // Social Links State
  const [socialLinks, setSocialLinks] = useState({
    leetcode: "",
    github: "",
    linkedin: "",
    website: "",
  });
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [socialForm, setSocialForm] = useState({
    leetcode: "",
    github: "",
    linkedin: "",
    website: "",
  });

  // Rankings State
  const [rankings, setRankings] = useState({
    globalRank: 0,
    quizRank: 0,
    engineeringRank: 0,
  });

  // Attachments State
  const [attachments, setAttachments] = useState([]);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  const [skillsEarned, setSkillsEarned] = useState([]);
  const [skillsEarnedInput, setSkillsEarnedInput] = useState("");
  const [resumeUpload, setResumeUpload] = useState(null);

  // Handle Profile Update - FIXED to actually save to backend
  const handleProfileUpdate = async () => {
    try {
      setIsSavingProfile(true);
      
      // Validate required fields
      if (!profileData.phone?.trim() || !profileData.location?.trim()) {
        alert('Please fill in phone and location (required fields)');
        setIsSavingProfile(false);
        return;
      }
      
      // Save basic profile data to backend
      const profilePayload = {
        phone: profileData.phone.trim(),
        location: profileData.location.trim(),
        college: profileData.college?.trim() || "",
        about: profileData.bio?.trim() || "",
      };
      
      // Send to backend - this persists to database
      await profileService.updateProfile(profilePayload);
      
      // Update localStorage cache with the saved data (for instant recovery on refresh)
      try {
        const cache = JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY)) || { profileData: {} };
        cache.profileData = { ...profileData };
        // Only cache valid server URLs, not temporary blob URLs
        if (cache.profileData.avatar && (cache.profileData.avatar.startsWith('blob:') || cache.profileData.avatar.startsWith('data:'))) {
          delete cache.profileData.avatar;
        }
        if (cache.profileData.banner && (cache.profileData.banner.startsWith('blob:') || cache.profileData.banner.startsWith('data:'))) {
          delete cache.profileData.banner;
        }
        localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
        console.log('Profile saved: backend database ✓ + cache ✓');
      } catch (e) {
        console.error('Warning: Cache update failed', e);
      }
      
      setIsEditingProfile(false);
      alert('Profile saved successfully! ✓ Changes are permanent.');
      
      // Trigger parent update if callback provided
      if (onUpdateUser) {
        onUpdateUser({
          ...currentUser,
          ...profileData,
        });
      }
      
      console.log("Profile saved to backend:", profilePayload);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert('Failed to update profile: ' + error.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (event) => {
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
        
        const currentCache = localStorage.getItem(PROFILE_CACHE_KEY);
        if (currentCache) {
          try {
            const cache = JSON.parse(currentCache);
            cache.profileData.avatar = serverUrl;
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
          } catch (e) {
            console.error('Cache update failed', e);
          }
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

    event.target.value = "";
  };

  const handleBannerUpload = async (event) => {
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
        
        const currentCache = localStorage.getItem(PROFILE_CACHE_KEY);
        if (currentCache) {
          try {
            const cache = JSON.parse(currentCache);
            cache.profileData.banner = serverUrl;
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
          } catch (e) {
            console.error('Cache update failed', e);
          }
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

    event.target.value = "";
  };

  // Work Experience Handlers
  const handleAddWork = () => {
    setEditingWork(null);
    setWorkForm({ company: "", position: "", duration: "", description: "" });
    setShowWorkModal(true);
  };

  const handleEditWork = (work) => {
    setEditingWork(work);
    setWorkForm({
      company: work.company,
      position: work.position,
      duration: work.duration,
      description: work.description,
    });
    setShowWorkModal(true);
  };

  const handleSaveWork = () => {
    (async () => {
      try {
        if (!workForm.company || !workForm.position || !workForm.description) {
          alert('Please fill in all required fields');
          return;
        }
        
        const [startDate, endDate] = workForm.duration ? workForm.duration.split(' - ').map(d => d.trim()) : ['', ''];
        
        const apiData = {
          role: workForm.position,
          company: workForm.company,
          start_date: startDate,
          end_date: endDate,
          current: workForm.current || false,
          description: workForm.description
        };
        
        if (editingWork && editingWork.id && typeof editingWork.id === 'number') {
          await profileService.updateWorkExperience(editingWork.id, apiData);
          setWorkExperiences(
            workExperiences.map((w) =>
              w.id === editingWork.id ? { id: editingWork.id, ...workForm } : w
            )
          );
        } else {
          const resp = await profileService.addWorkExperience(apiData);
          const newItem = { id: resp.id || Date.now(), ...workForm };
          setWorkExperiences([...workExperiences, newItem]);
        }
        alert('Work experience saved successfully! ✓');
      } catch (err) {
        console.error('Failed to save work experience:', err);
        alert('Failed to save work experience: ' + err.message);
      }
    })();
    setShowWorkModal(false);
    setEditingWork(null);
  };

  const handleDeleteWork = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteWorkExperience(id);
        }
        setWorkExperiences(workExperiences.filter((w) => w.id !== id));
      } catch (err) {
        console.error('Failed to delete work experience:', err);
        alert('Failed to delete work experience: ' + err.message);
      }
    })();
  };

  // Certificate Handlers
  const handleAddCertificate = () => {
    setEditingCertificate(null);
    setCertForm({ title: "", description: "", issuer: "" });
    setShowCertModal(true);
  };

  const handleEditCertificate = (cert) => {
    setEditingCertificate(cert);
    setCertForm({
      title: cert.title || cert.name || "",
      description: cert.description || "",
      issuer: cert.issuer || "",
    });
    setShowCertModal(true);
  };

  const handleSaveCertificate = () => {
    (async () => {
      try {
        if (!certForm.title?.trim() || !certForm.issuer?.trim()) {
          alert('Please fill in: Certificate Title * and Issuing Organization * (required)');
          return;
        }
        const apiData = {
          title: certForm.title,
          issuer: certForm.issuer,
          description: certForm.description,
          date: new Date().toISOString().split('T')[0],
        };

        if (editingCertificate && editingCertificate.id && typeof editingCertificate.id === 'number') {
          await profileService.updateCertificate(editingCertificate.id, apiData);
          setCertificates(
            certificates.map((cert) =>
              cert.id === editingCertificate.id
                ? { ...editingCertificate, ...certForm }
                : cert
            )
          );
        } else {
          const resp = await profileService.addCertificate(apiData);
          setCertificates([...certificates, { id: resp.id || Date.now(), ...certForm }]);
        }
        alert('Certificate saved successfully! ✓');
      } catch (err) {
        console.error('Failed to save certificate:', err);
        alert('Failed to save certificate: ' + err.message);
      }
    })();
    setShowCertModal(false);
    setEditingCertificate(null);
  };

  const handleDeleteCertificate = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteCertificate(id);
        }
        setCertificates(certificates.filter((c) => c.id !== id));
      } catch (err) {
        console.error('Failed to delete certificate:', err);
        alert('Failed to delete certificate: ' + err.message);
      }
    })();
  };

  // Project Handlers
  const handleAddProject = () => {
    setEditingProject(null);
    setProjectForm({ title: "", description: "", technologies: "", link: "" });
    setShowProjectModal(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description,
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : project.technologies || "",
      link: project.link || "",
    });
    setShowProjectModal(true);
  };

  const handleSaveProject = () => {
    (async () => {
      try {
        const apiData = {
          title: projectForm.title,
          description: projectForm.description,
          technologies: projectForm.technologies,
          link: projectForm.link,
        };

        if (editingProject && editingProject.id && typeof editingProject.id === 'number') {
          await profileService.updateProject(editingProject.id, apiData);
          setProjects(
            projects.map((proj) =>
              proj.id === editingProject.id
                ? { ...editingProject, ...projectForm }
                : proj
            )
          );
        } else {
          const resp = await profileService.addProject(apiData);
          setProjects([...projects, { id: resp.id || Date.now(), ...projectForm }]);
        }
        alert('Project saved successfully! ✓');
      } catch (err) {
        console.error('Failed to save project:', err);
        alert('Failed to save project: ' + err.message);
      }
    })();
    setShowProjectModal(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteProject(id);
        }
        setProjects(projects.filter((p) => p.id !== id));
      } catch (err) {
        console.error('Failed to delete project:', err);
        alert('Failed to delete project: ' + err.message);
      }
    })();
  };

  // Achievement Handlers
  const handleAddAchievement = () => {
    setEditingAchievement(null);
    setAchievementForm({ title: "", description: "" });
    setShowAchievementModal(true);
  };

  const handleEditAchievement = (achievement) => {
    setEditingAchievement(achievement);
    setAchievementForm({
      title: achievement.title,
      description: achievement.description,
    });
    setShowAchievementModal(true);
  };

  const handleSaveAchievement = () => {
    (async () => {
      try {
        const apiData = {
          title: achievementForm.title,
          description: achievementForm.description,
          date: new Date().toISOString().split('T')[0],
        };

        if (editingAchievement && editingAchievement.id && typeof editingAchievement.id === 'number') {
          await profileService.updateAchievement(editingAchievement.id, apiData);
          setAchievements(
            achievements.map((ach) =>
              ach.id === editingAchievement.id
                ? { ...editingAchievement, ...achievementForm }
                : ach
            )
          );
        } else {
          const resp = await profileService.addAchievement(apiData);
          setAchievements([...achievements, { id: resp.id || Date.now(), ...achievementForm }]);
        }
        alert('Achievement saved successfully! ✓');
      } catch (err) {
        console.error('Failed to save achievement:', err);
        alert('Failed to save achievement: ' + err.message);
      }
    })();
    setShowAchievementModal(false);
    setEditingAchievement(null);
  };

  const handleDeleteAchievement = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteAchievement(id);
        }
        setAchievements(achievements.filter((a) => a.id !== id));
      } catch (err) {
        console.error('Failed to delete achievement:', err);
        alert('Failed to delete achievement: ' + err.message);
      }
    })();
  };

  // Responsibility Handlers
  const handleAddResponsibility = () => {
    setEditingResponsibility(null);
    setResponsibilityForm({ 
      title: "", 
      organization: "",
      description: "",
      startDate: "",
      endDate: "",
      current: false,
    });
    setShowResponsibilityModal(true);
  };

  const handleEditResponsibility = (responsibility) => {
    setEditingResponsibility(responsibility);
    setResponsibilityForm({
      title: responsibility.title || '',
      organization: responsibility.organization || '',
      description: responsibility.description || '',
      startDate: responsibility.start_date || '',
      endDate: responsibility.end_date || '',
      current: responsibility.current || false,
    });
    setShowResponsibilityModal(true);
  };

  const handleSaveResponsibility = () => {
    (async () => {
      try {
        // Validate required fields
        if (!responsibilityForm.title?.trim() || !responsibilityForm.organization?.trim() || !responsibilityForm.description?.trim() || !responsibilityForm.startDate?.trim()) {
          alert('Please fill in: Title, Organization, Description, and Start Date (all required)');
          return;
        }

        // Map form fields to backend requirements
        const apiData = {
          title: responsibilityForm.title.trim(),
          organization: responsibilityForm.organization.trim(),
          description: responsibilityForm.description.trim(),
          start_date: responsibilityForm.startDate.trim(),
          end_date: responsibilityForm.endDate?.trim() || '',
          current: responsibilityForm.current || false,
        };

        if (editingResponsibility && editingResponsibility.id && typeof editingResponsibility.id === 'number') {
          await profileService.updateResponsibility(editingResponsibility.id, apiData);
          setResponsibilities(
            responsibilities.map((resp) =>
              resp.id === editingResponsibility.id
                ? { ...editingResponsibility, ...responsibilityForm }
                : resp
            )
          );
        } else {
          const resp = await profileService.addResponsibility(apiData);
          setResponsibilities([...responsibilities, { id: resp.id || Date.now(), ...responsibilityForm }]);
        }
        alert('Responsibility saved successfully! ✓');
      } catch (err) {
        console.error('Failed to save responsibility:', err);
        alert('Failed to save responsibility: ' + err.message);
      }
    })();
    setShowResponsibilityModal(false);
    setEditingResponsibility(null);
  };

  const handleDeleteResponsibility = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteResponsibility(id);
        }
        setResponsibilities(responsibilities.filter((r) => r.id !== id));
      } catch (err) {
        console.error('Failed to delete responsibility:', err);
        alert('Failed to delete responsibility: ' + err.message);
      }
    })();
  };

  // Load PDF generation libraries
  useEffect(() => {
    // Load html2pdf
    const html2pdfScript = document.createElement('script');
    html2pdfScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    html2pdfScript.async = true;
    document.body.appendChild(html2pdfScript);

    // Load jsPDF as fallback
    const jsPDFScript = document.createElement('script');
    jsPDFScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    jsPDFScript.async = true;
    document.body.appendChild(jsPDFScript);

    // Load html2canvas for jsPDF
    const html2canvasScript = document.createElement('script');
    html2canvasScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    html2canvasScript.async = true;
    document.body.appendChild(html2canvasScript);

    return () => {
      [html2pdfScript, jsPDFScript, html2canvasScript].forEach((script) => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      });
    };
  }, []);

  // Load profile on mount - FIXED: restore all cached data properly
  useEffect(() => {
    // Try to restore from cache first - THIS IS CRITICAL FOR PERSISTENCE
    try {
      const cached = localStorage.getItem(PROFILE_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        
        // Restore profileData with blob filtering 
        if (parsed && parsed.profileData) {
          const pd = { ...parsed.profileData };
          if (pd.avatar && (pd.avatar.startsWith('blob:') || pd.avatar.startsWith('data:'))) {
            delete pd.avatar;
          }
          if (pd.banner && (pd.banner.startsWith('blob:') || pd.banner.startsWith('data:'))) {
            delete pd.banner;
          }
          if (pd && Object.keys(pd).length > 0) {
            setProfileData((prev) => ({ ...prev, ...pd }));
            console.log('✓ Restored: profileData from cache');
          }
        }
        
        // Restore all sections - THIS WAS MISSING/BROKEN
        if (parsed.skills && Array.isArray(parsed.skills) && parsed.skills.length > 0) {
          setSkillsEarned(parsed.skills);
          console.log('✓ Restored:', parsed.skills.length, 'skills from cache');
        }
        
        if (parsed.education && Object.keys(parsed.education).length > 0) {
          setEducation(parsed.education);
          console.log('✓ Restored: education from cache');
        }
        
        if (parsed.educations && Array.isArray(parsed.educations) && parsed.educations.length > 0) {
          setEducations(parsed.educations);
          console.log('✓ Restored:', parsed.educations.length, 'educations from cache');
        }
        
        if (parsed.workExperiences && Array.isArray(parsed.workExperiences) && parsed.workExperiences.length > 0) {
          setWorkExperiences(parsed.workExperiences);
          console.log('✓ Restored:', parsed.workExperiences.length, 'work experiences from cache');
        }
        
        if (parsed.projects && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
          setProjects(parsed.projects);
          console.log('✓ Restored:', parsed.projects.length, 'projects from cache');
        }
        
        if (parsed.certificates && Array.isArray(parsed.certificates) && parsed.certificates.length > 0) {
          setCertificates(parsed.certificates);
          console.log('✓ Restored:', parsed.certificates.length, 'certificates from cache');
        }
        
        if (parsed.achievements && Array.isArray(parsed.achievements) && parsed.achievements.length > 0) {
          setAchievements(parsed.achievements);
          console.log('✓ Restored:', parsed.achievements.length, 'achievements from cache');
        }
        
        if (parsed.responsibilities && Array.isArray(parsed.responsibilities) && parsed.responsibilities.length > 0) {
          setResponsibilities(parsed.responsibilities);
          console.log('✓ Restored:', parsed.responsibilities.length, 'responsibilities from cache');
        }
        
        if (parsed.socialLinks && Object.keys(parsed.socialLinks).length > 0) {
          setSocialLinks(parsed.socialLinks);
          console.log('✓ Restored: social links from cache');
        }
        
        if (parsed.resumeUpload) {
          setResumeUpload(parsed.resumeUpload);
          console.log('✓ Restored: resume from cache');
        }
        
        console.log('CACHE RESTORE COMPLETE - All data loaded');
      }
    } catch (e) {
      console.error('Failed to parse profile cache:', e);
    }

    // Load from backend (sync with persistent storage)
    (async () => {
      try {
        const data = await profileService.getProfile();
        console.log('Syncing with backend - loaded data:', {
          phone: data.phone,
          location: data.location,
          college: data.college,
          about: data.about,
          hasAvatar: !!data.avatar,
          hasBanner: !!data.banner,
        });

        // Update profile - priority: cache/local over backend
        // This prevents unsaved edits from being overwritten by backend blanks
        setProfileData((prev) => ({
          ...prev,
          username: prev.username || data.name || currentUser.username || "",
          email: prev.email || data.email || currentUser.email || "",
          phone: prev.phone || data.phone || '',
          location: prev.location || data.location || '',
          college: prev.college || data.college || '',
          bio: prev.bio || data.about || '',
          avatar: prev.avatar || data.avatar || '',
          banner: prev.banner || data.banner || '',
        }));

        // Skills
        setSkillsEarned(data.skills || []);

        // Social Links - FIXED: Now properly loads from backend
        if (data.socialLinks) {
          setSocialLinks({
            leetcode: data.socialLinks.leetcode || "",
            github: data.socialLinks.github || "",
            linkedin: data.socialLinks.linkedin || "",
            website: data.socialLinks.website || "",
          });
        }

        // Rankings - FIXED: Now properly loads from backend
        if (data.rank !== undefined) {
          setRankings({
            globalRank: data.rank || 0,
            quizRank: data.rank || 0,
            engineeringRank: data.rank || 0,
          });
        }

        // Education (take first or map) - LOAD ALL EDUCATIONS
        if (Array.isArray(data.education) && data.education.length) {
          const e = data.education[0];
          setEducation({
            school: e.school || '',
            degree: e.degree || '',
            field: e.field || '',
            startYear: e.start_date || '',
            endYear: e.end_date || '',
            type: '',
            grade: e.grade || '',
            cgpa: '',
            skills: e.skills || [],
          });
          setEditingEducation(e.id);
          
          // LOAD ALL EDUCATIONS ARRAY - FIX FOR PERSISTENCE
          setEducations(data.education.map((edu) => ({
            id: edu.id,
            school: edu.school || '',
            degree: edu.degree || '',
            field: edu.field || '',
            startYear: edu.start_date || '',
            endYear: edu.end_date || '',
            type: edu.type || '',
            grade: edu.grade || '',
            cgpa: edu.cgpa || '',
            skills: edu.skills || [],
          })));
        }

        // Work Experience
        setWorkExperiences(
          Array.isArray(data.workExperience)
            ? data.workExperience.map((w) => ({
                id: w.id,
                company: w.company,
                position: w.role,
                duration: `${w.start_date || ''} - ${w.end_date || ''}`,
                description: w.description,
              }))
            : []
        );

        // Projects
        setProjects(
          Array.isArray(data.projects)
            ? data.projects.map((p) => ({
                id: p.id,
                title: p.title,
                description: p.description,
                technologies: Array.isArray(p.technologies) ? p.technologies.join(', ') : p.technologies || "",
                link: p.link || "",
              }))
            : []
        );

        // Certificates
        setCertificates(
          Array.isArray(data.certificates)
            ? data.certificates.map((c) => ({
                id: c.id,
                title: c.title || c.name || "",
                description: c.description || "",
                issuer: c.issuer || "",
              }))
            : []
        );

        // Achievements
        setAchievements(
          Array.isArray(data.achievements)
            ? data.achievements.map((a) => ({
                id: a.id,
                title: a.title,
                description: a.description,
              }))
            : []
        );

        // Responsibilities
        setResponsibilities(
          Array.isArray(data.responsibilities)
            ? data.responsibilities.map((r) => ({
                id: r.id,
                title: r.title || r.organization || "",
                description: r.description,
              }))
            : []
        );

        // Resume
        if (data.resume) {
          setResumeUpload({
            id: data.resume.id,
            name: data.resume.filename,
            url: data.resume.url,
            uploadDate: data.resume.uploaded_at,
          });
        }

        if (Array.isArray(data.attachments)) {
          setAttachments(
            data.attachments.map((att) => ({
              id: att.id,
              name: att.name,
              url: att.url,
              uploadDate: att.uploaded_at,
            }))
          );
        } else {
          const list = await profileService.listAttachments();
          setAttachments(
            list.map((att) => ({
              id: att.id,
              name: att.name,
              url: att.url,
              uploadDate: att.uploaded_at,
            }))
          );
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    })();
  }, []);

  // Persist profile edits to cache - for instant recovery on refresh
  useEffect(() => {
    const persistToCache = () => {
      try {
        // Filter out temporary blob/data URLs - only cache server URLs
        const safeProfile = { ...profileData };
        if (safeProfile.avatar && (safeProfile.avatar.startsWith('blob:') || safeProfile.avatar.startsWith('data:'))) {
          delete safeProfile.avatar;
        }
        if (safeProfile.banner && (safeProfile.banner.startsWith('blob:') || safeProfile.banner.startsWith('data:'))) {
          delete safeProfile.banner;
        }

        // Cache all data sections - THIS IS CRITICAL for persistence
        const cache = {
          profileData: safeProfile,
          skills: skillsEarned || [],
          education: education || {},
          educations: educations || [],
          workExperiences: workExperiences || [],
          projects: projects || [],
          certificates: certificates || [],
          achievements: achievements || [],
          responsibilities: responsibilities || [],
          socialLinks: socialLinks || {},
          resumeUpload: resumeUpload || null,
          lastSaved: new Date().toISOString(),
        };
        
        localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
        console.log('✓ All data persisted to cache');
      } catch (e) {
        console.error('Failed to write profile cache:', e);
      }
    };

    // Debounce cache writes to avoid excessive updates
    const timer = setTimeout(persistToCache, 300);
    return () => clearTimeout(timer);
  }, [profileData, skillsEarned, education, educations, workExperiences, projects, certificates, achievements, responsibilities, socialLinks, resumeUpload]);

  const handleResumeUpload = async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    try {
      const response = await profileService.uploadResume(file);
      
      const uploadedItem = {
        id: response.resume?.id || response.id || Date.now(),
        name: response.resume?.filename || file.name,
        uploadDate: new Date().toISOString().split("T")[0],
        url: response.resume?.url || response.file_url || null,
      };

      setResumeUpload(uploadedItem);
      alert('Resume uploaded successfully! ✓');
    } catch (error) {
      console.error('Error uploading resume:', error);
      alert('Failed to upload resume: ' + error.message);
    }
    event.target.value = "";
  };

  const handleResumeDelete = async () => {
    if (!resumeUpload) return;

    try {
      if (resumeUpload.id) {
        await profileService.deleteResume(resumeUpload.id);
      }
      
      setResumeUpload(null);
      alert('Resume deleted successfully! ✓');
    } catch (error) {
      console.error('Error deleting resume:', error);
      if (error.message && error.message.includes('404')) {
        setResumeUpload(null);
        alert('Resume removed (was not found on server).');
        return;
      }
      alert('Failed to delete resume: ' + error.message);
    }
  };

  const loadJsPdf = () => {
    if (window.jspdf && window.jspdf.jsPDF) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load jsPDF')); 
      document.body.appendChild(script);
    });
  };

  const buildInsightsPrompt = () => {
    const profileSnapshot = {
      name: profileData.username || currentUser.username || '',
      email: profileData.email || currentUser.email || '',
      location: profileData.location || '',
      bio: profileData.bio || '',
      skills: skillsEarned || [],
      education: educations || [],
      experience: workExperiences || [],
      projects: projects || [],
      certificates: certificates || [],
      achievements: achievements || [],
    };

    const resumeSnapshot = {
      summary: resumeData.summary || '',
      template: selectedTemplate || '',
    };

    return (
      "Create a concise career coach insight report. Provide: " +
      "1) Strengths (3 bullets), 2) Improvement areas (3 bullets), " +
      "3) Suggested roles (3 bullets), 4) Quick next steps (3 bullets). " +
      "Keep it professional and actionable.\n\n" +
      `Profile Data: ${JSON.stringify(profileSnapshot)}\n` +
      `Resume Data: ${JSON.stringify(resumeSnapshot)}\n`
    );
  };

  const handleGenerateInsights = async () => {
    if (isGeneratingInsights) return;
    setIsGeneratingInsights(true);

    try {
      // Load jsPDF library
      await loadJsPdf();

      // Build the AI prompt
      const prompt = buildInsightsPrompt();
      
      // Get user data
      const userDataStr = localStorage.getItem('user');
      if (!userDataStr) {
        throw new Error('User session not found. Please log in again.');
      }

      let userData, token;
      try {
        userData = JSON.parse(userDataStr);
        token = userData.token || userData.access || '';
      } catch (e) {
        console.error('Failed to parse user data:', e);
        throw new Error('Invalid user session. Please log in again.');
      }
      
      console.log('Generating AI insights for user:', userData.username);
      
      // Prepare headers (token is optional)
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      // Prepare request body
      const requestBody = {
        content: 'Generate AI insights for this profile.',
        section: 'AI Career Coach Insights',
        prompt,
        profile: {
          name: profileData.username || currentUser.username || userData.username || '',
          email: profileData.email || currentUser.email || userData.email || '',
          location: profileData.location || '',
        },
        resume: {
          summary: resumeData.summary || '',
          template: selectedTemplate || '',
        },
      };
      
      // Add username (required)
      requestBody.username = userData.username;
      
      // Only add user_id if it's a valid number
      if (userData.id && typeof userData.id === 'number') {
        requestBody.user_id = userData.id;
      }
      
      // Call AI enhancement API
      const response = await fetch(`${API_BASE_URL}/api/resume/enhance/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate insights (Status: ${response.status})`);
      }

      const data = await response.json();
      const insightsText = data.enhanced_text || data.enhanced_content || '';

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;
      let cursorY = margin;

      const addSection = (title, body) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text(title, margin, cursorY);
        cursorY += 18;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        const lines = doc.splitTextToSize(body, pageWidth - margin * 2);
        lines.forEach((line) => {
          if (cursorY > pageHeight - margin) {
            doc.addPage();
            cursorY = margin;
          }
          doc.text(line, margin, cursorY);
          cursorY += 14;
        });
        cursorY += 8;
      };

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('AI Career Coach Insights', margin, cursorY);
      cursorY += 22;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()}`, margin, cursorY);
      cursorY += 18;

      const profileSummary = [
        `Name: ${profileData.username || currentUser.username || 'N/A'}`,
        `Email: ${profileData.email || currentUser.email || 'N/A'}`,
        `Location: ${profileData.location || 'N/A'}`,
        `Skills: ${(skillsEarned || []).join(', ') || 'N/A'}`,
      ].join('\n');

      addSection('Profile Summary', profileSummary);

      if (resumeData.summary) {
        addSection('Resume Summary', resumeData.summary);
      } else {
        addSection('Resume Summary', 'No resume summary available.');
      }

      addSection('AI Insights', insightsText || 'No insights available.');

      const pdfBlob = doc.output('blob');
      const filename = `AI_Insights_${Date.now()}.pdf`;
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

      const uploadResponse = await profileService.uploadAttachment(pdfFile, 'ai_insights');
      const newAttachment = {
        id: uploadResponse.id,
        name: uploadResponse.name || filename,
        url: uploadResponse.url,
        uploadDate: uploadResponse.uploaded_at || new Date().toISOString(),
        size: uploadResponse.size || pdfBlob.size,
        type: uploadResponse.type || 'ai_insights',
      };

      setAttachments((prev) => [newAttachment, ...prev]);
      alert('✓ Insights PDF generated and saved to attachments!');
    } catch (error) {
      console.error('Failed to generate insights PDF:', error);
      const errorMsg = error.message || 'Unknown error occurred';
      alert(`Failed to generate insights PDF:\n\n${errorMsg}\n\nPlease check the browser console for more details.`);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!confirm('Are you sure you want to permanently delete this attachment?')) {
      return;
    }
    
    try {
      await profileService.deleteAttachment(attachmentId);
      setAttachments((prev) => prev.filter((att) => att.id !== attachmentId));
      alert('✓ Attachment deleted permanently.');
    } catch (error) {
      console.error('Failed to delete attachment:', error);
      alert('Failed to delete attachment: ' + error.message);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      const previous = profileData.avatar;
      setProfileData((prev) => ({ ...prev, avatar: '' }));
      try { localStorage.removeItem(PROFILE_CACHE_KEY); } catch(e){}

      try {
        await profileService.deleteAvatar(previous);
      } catch (e) {
        console.warn('Backend avatar delete failed:', e);
      }

      alert('Avatar removed');
    } catch (err) {
      console.error('Failed to remove avatar:', err);
      alert('Failed to remove avatar: ' + err.message);
    }
  };

  const handleRemoveBanner = async () => {
    try {
      const previous = profileData.banner;
      setProfileData((prev) => ({ ...prev, banner: '' }));
      try { localStorage.removeItem(PROFILE_CACHE_KEY); } catch(e){}

      try {
        await profileService.deleteBanner(previous);
      } catch (e) {
        console.warn('Backend banner delete failed:', e);
      }

      alert('Banner removed');
    } catch (err) {
      console.error('Failed to remove banner:', err);
      alert('Failed to remove banner: ' + err.message);
    }
  };

  // Education save handler - FIXED to support both create and update
  const handleSaveEducation = async () => {
    try {
      if (!education.school?.trim() || !education.degree?.trim() || !education.field?.trim() || !education.startYear?.trim()) {
        alert('Please fill in: School *, Degree *, Field *, and Start Year * (required)');
        return;
      }

      const apiData = {
        school: education.school.trim(),
        degree: education.degree.trim(),
        field: education.field.trim(),
        start_date: education.startYear.trim(),
        end_date: education.endYear?.trim() || '',
        grade: education.grade?.trim() || '',
      };

      if (editingEducation && editingEducation.id && typeof editingEducation.id === 'number') {
        await profileService.updateEducation(editingEducation.id, apiData);
        setEducations(
          educations.map((edu) =>
            edu.id === editingEducation.id
              ? { ...editingEducation, ...education }
              : edu
          )
        );
        alert('Education updated successfully! ✓');
      } else {
        const resp = await profileService.addEducation(apiData);
        setEducations([...educations, { id: resp.id || Date.now(), ...education }]);
        alert('Education saved successfully! ✓');
      }
      setShowEducationModal(false);
      setEducation({
        school: "",
        degree: "",
        field: "",
        startYear: "",
        endYear: "",
        type: "",
        grade: "",
        cgpa: "",
        skills: [],
      });
      setEditingEducation(null);
    } catch (err) {
      console.error('Failed to save education:', err);
      alert('Failed to save education: ' + err.message);
    }
  };

  const handleAddEducation = () => {
    setEditingEducation(null);
    setEducation({
      school: "",
      degree: "",
      field: "",
      startYear: "",
      endYear: "",
      type: "",
      grade: "",
      cgpa: "",
      skills: [],
    });
    setShowEducationModal(true);
  };

  const handleEditEducation = (edu) => {
    setEditingEducation(edu);
    setEducation({
      school: edu.school || '',
      degree: edu.degree || '',
      field: edu.field || '',
      startYear: edu.start_date || '',
      endYear: edu.end_date || '',
      type: edu.type || '',
      grade: edu.grade || '',
      cgpa: edu.cgpa || '',
      skills: edu.skills || [],
    });
    setShowEducationModal(true);
  };

  const handleDeleteEducation = (id) => {
    (async () => {
      try {
        if (id && typeof id === 'number') {
          await profileService.deleteEducation(id);
        }
        setEducations(educations.filter((e) => e.id !== id));
      } catch (err) {
        console.error('Failed to delete education:', err);
        alert('Failed to delete education: ' + err.message);
      }
    })();
  };

  const handleAddSkill = async () => {
    const trimmed = skillsEarnedInput.trim();
    if (!trimmed) return;

    try {
      const skillData = { name: trimmed };
      await profileService.addSkill(skillData);
      
      setSkillsEarned((prev) => [...prev, trimmed]);
      setSkillsEarnedInput("");
      alert('Skill added successfully! ✓');
    } catch (error) {
      console.error('Error adding skill:', error);
      // If skill already exists, just add locally
      if (error.message && error.message.includes('already exists')) {
        setSkillsEarned((prev) => [...prev, trimmed]);
        setSkillsEarnedInput("");
        alert('Skill added! ✓');
      } else {
        alert('Failed to add skill: ' + error.message);
      }
    }
  };

  const handleRemoveSkill = async (index) => {
    const skill = skillsEarned[index];
    
    try {
      const skillData = { name: skill };
      await profileService.removeSkill(skillData);
      
      setSkillsEarned((prev) => prev.filter((_, idx) => idx !== index));
      alert('Skill removed successfully! ✓');
    } catch (error) {
      console.error('Error removing skill:', error);
      // Even if backend fails, remove locally
      setSkillsEarned((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleEditSocialLinks = () => {
    setSocialForm({ ...socialLinks });
    setShowSocialModal(true);
  };

  const handleSaveSocialLinks = async () => {
    try {
      await profileService.updateSocialLinks(socialForm);
      
      setSocialLinks({ ...socialForm });
      setShowSocialModal(false);
      alert('Social links updated successfully! ✓');
    } catch (error) {
      console.error('Error updating social links:', error);
      alert('Failed to update social links: ' + error.message);
    }
  };

  const hasEducation = Boolean(
    education.school ||
      education.degree ||
      education.field ||
      education.startYear ||
      education.endYear ||
      education.type ||
      education.grade ||
      education.cgpa ||
      (education.skills && education.skills.length)
  );

  const hasSocialLinks = Boolean(
    socialLinks.leetcode ||
      socialLinks.github ||
      socialLinks.linkedin ||
      socialLinks.website
  );

  const displayProfile = {
    ...currentUser,
    ...profileData,
  };

  return (
    <div className="dashboard profile-page">
      <Sidebar onLogout={onLogout} user={currentUser} />
      <main className="content">
        <Topbar user={currentUser} onLogout={onLogout} />
        <div className="dashboard-body profile-new-container">
          {/* Profile Header */}
          <div className="profile-header-section">
            <div className="profile-banner">
              {displayProfile.banner ? (
                <img src={normalizeImageUrl(displayProfile.banner)} alt="Banner" />
              ) : (
                <div className="profile-banner-placeholder">Add your banner</div>
              )}
              <label className="profile-banner-upload">
                <Upload size={16} /> Upload Banner
                <input
                  className="profile-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                />
              </label>
              {displayProfile.banner && (
                <button className="banner-remove-btn" title="Remove banner" onClick={handleRemoveBanner}>
                  X
                </button>
              )}
              <div className="profile-avatar-section">
                {displayProfile.avatar ? (
                  <img
                    src={normalizeImageUrl(displayProfile.avatar)}
                    alt={displayProfile.username || "Profile"}
                    className="profile-avatar"
                  />
                ) : (
                  <div className="profile-avatar-placeholder">
                    {(displayProfile.username || "?").charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="profile-avatar-upload">
                  <Upload size={16} />
                  <input
                    className="profile-upload-input"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                  />
                </label>
                {displayProfile.avatar && (
                  <button className="profile-remove-btn" title="Remove avatar" onClick={handleRemoveAvatar}>
                    X
                  </button>
                )}
              </div>
            </div>
            <div className="profile-header-content">
              <div className="profile-header-info">
                <h1 className="profile-name">
                  {displayProfile.username || "Your Name"}
                </h1>
                <p className="profile-bio">
                  {displayProfile.bio || "Add a short bio to introduce yourself."}
                </p>
                <p className="profile-location">
                  <MapPin size={16} />
                  {displayProfile.location || "Add your location"}
                </p>
                <button
                  className="btn-edit-profile"
                  onClick={() => setIsEditingProfile(true)}
                >
                  <Edit2 size={16} /> Edit Profile
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="profile-grid">
            {/* Left Column */}
            <div className="profile-left-column">
              {/* Streaks Calendar */}
              <section className="profile-section">
                <StreakCalendar user={currentUser} />
              </section>

              {/* AI Career Coach */}
              <section className="profile-section ai-coach-section">
                <div className="section-header">
                  <h2><Sparkles size={20} /> AI Career Coach</h2>
                </div>
                <p className="ai-coach-text">
                  Optimize your resume and profile with Gemini AI.
                </p>
                <button className="btn-ai" onClick={handleGenerateInsights} disabled={isGeneratingInsights}>
                  {isGeneratingInsights ? 'Generating...' : 'Generate Insights'}
                </button>
              </section>

              {/* Work Experience */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Briefcase size={20} /> Work Experience</h2>
                </div>
                <p className="section-subtitle">
                  Narrate your professional journey and fast-track your way to new career heights!
                </p>

                {workExperiences.length === 0 ? (
                  <p className="empty-state">No work experience added yet.</p>
                ) : (
                  workExperiences.map((work) => (
                    <div key={work.id} className="experience-card">
                      <div className="experience-header">
                        <h3>{work.company}</h3>
                        <div className="card-actions">
                          <button className="btn-edit-small" onClick={() => handleEditWork(work)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="btn-delete-small" onClick={() => handleDeleteWork(work.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="experience-position">{work.position}</p>
                      <p className="experience-duration"><Calendar size={14} /> {work.duration}</p>
                      <p className="experience-description">{work.description}</p>
                    </div>
                  ))
                )}

                <button className="btn-add-section" onClick={handleAddWork}>
                  <Plus size={16} /> Add Work Experience
                </button>
              </section>

              {/* Education */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Book size={20} /> Education</h2>
                </div>

                {educations.length === 0 ? (
                  <p className="empty-state">No education added yet.</p>
                ) : (
                  <>
                    {educations.map((edu) => (
                      <div key={edu.id} className="education-card">
                        <div className="education-header">
                          <h3>{edu.school}</h3>
                          <div className="button-group">
                            <button className="btn-edit-small" onClick={() => handleEditEducation(edu)}>
                              <Edit2 size={16} />
                            </button>
                            <button className="btn-delete-small" onClick={() => handleDeleteEducation(edu.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <p className="education-degree">
                          {edu.degree} {edu.field ? `in ${edu.field}` : ""}
                        </p>
                        <p className="education-duration">
                          {edu.startYear} {edu.endYear ? `- ${edu.endYear}` : ""} • {edu.type}
                        </p>
                        <p className="education-description">Add details about your education journey.</p>

                        <div className="education-stats">
                          <div className="stat-item">
                            <span className="stat-label">GRADE</span>
                            <span className="stat-value">{edu.grade || "-"}</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-label">CGPA</span>
                            <span className="stat-value">{edu.cgpa || "-"}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                <button className="btn-add-section" onClick={handleAddEducation}>
                  <Plus size={16} /> Add Education
                </button>
              </section>

              {/* Add Education Modal */}
              {showEducationModal && (
                <div className="modal-overlay">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h2>{editingEducation ? "Edit Education" : "Add Education"}</h2>
                      <button className="btn-close" onClick={() => setShowEducationModal(false)}>
                        <X size={24} />
                      </button>
                    </div>
                    <div className="modal-body">
                      <div className="form-group">
                        <label>School <span style={{color: 'red'}}>*</span></label>
                        <input type="text" value={education.school} onChange={(e) => setEducation({...education, school: e.target.value})} placeholder="School name" />
                      </div>
                      <div className="form-group">
                        <label>Degree <span style={{color: 'red'}}>*</span></label>
                        <input type="text" value={education.degree} onChange={(e) => setEducation({...education, degree: e.target.value})} placeholder="Degree" />
                      </div>
                      <div className="form-group">
                        <label>Field <span style={{color: 'red'}}>*</span></label>
                        <input type="text" value={education.field} onChange={(e) => setEducation({...education, field: e.target.value})} placeholder="Field of study" />
                      </div>
                      <div className="form-group">
                        <label>Start Year <span style={{color: 'red'}}>*</span></label>
                        <input type="text" value={education.startYear} onChange={(e) => setEducation({...education, startYear: e.target.value})} placeholder="Start year" />
                      </div>
                      <div className="form-group">
                        <label>End Year</label>
                        <input type="text" value={education.endYear} onChange={(e) => setEducation({...education, endYear: e.target.value})} placeholder="End year" />
                      </div>
                      <div className="form-group">
                        <label>Grade / CGPA</label>
                        <input type="text" value={education.grade} onChange={(e) => setEducation({...education, grade: e.target.value})} placeholder="Grade" />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button className="btn-cancel" onClick={() => setShowEducationModal(false)}>Cancel</button>
                      <button className="btn-save" onClick={handleSaveEducation}>Save Education</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Responsibilities */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Award size={20} /> Responsibilities</h2>
                </div>
                <p className="section-subtitle">
                  Highlight the responsibilities you've mastered to demonstrate your leadership and expertise!
                </p>

                {responsibilities.length === 0 ? (
                  <p className="empty-state">No responsibilities added yet.</p>
                ) : (
                  responsibilities.map((resp) => (
                    <div key={resp.id} className="responsibility-card">
                      <div className="responsibility-header">
                        <h3>{resp.title}</h3>
                        <div className="card-actions">
                          <button className="btn-edit-small" onClick={() => handleEditResponsibility(resp)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="btn-delete-small" onClick={() => handleDeleteResponsibility(resp.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="responsibility-description">{resp.description}</p>
                    </div>
                  ))
                )}

                <button className="btn-add-section" onClick={handleAddResponsibility}>
                  <Plus size={16} /> Add Responsibility
                </button>
              </section>

              {/* Certificates */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><FileText size={20} /> Certificate</h2>
                </div>

                {certificates.length === 0 ? (
                  <p className="empty-state">No certificates added yet.</p>
                ) : (
                  certificates.map((cert) => (
                    <div key={cert.id} className="certificate-card">
                      <div className="cert-header">
                        <div className="cert-info">
                          <h3>{cert.title}</h3>
                          <p className="cert-description">{cert.description}</p>
                          <p className="cert-issuer"><strong>Issued by:</strong> {cert.issuer}</p>
                        </div>
                        <div className="card-actions">
                          <button className="btn-edit-small" onClick={() => handleEditCertificate(cert)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="btn-delete-small" onClick={() => handleDeleteCertificate(cert.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                <button className="btn-add-section" onClick={handleAddCertificate}>
                  <Plus size={16} /> Add Certificate
                </button>
              </section>

              {/* Projects */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Briefcase size={20} /> Projects</h2>
                </div>
                <p className="section-subtitle">
                  Unveil your projects to the world and pave your path to professional greatness!
                </p>

                {projects.length === 0 ? (
                  <p className="empty-state">No projects added yet.</p>
                ) : (
                  projects.map((proj) => (
                    <div key={proj.id} className="project-card">
                      <div className="project-header">
                        <h3>{proj.title}</h3>
                        <div className="card-actions">
                          <button className="btn-edit-small" onClick={() => handleEditProject(proj)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="btn-delete-small" onClick={() => handleDeleteProject(proj.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="project-description">{proj.description}</p>
                      {proj.technologies && <p className="project-tech"><strong>Tech:</strong> {proj.technologies}</p>}
                      {proj.link && (
                        <a href={proj.link} className="project-link" target="_blank" rel="noopener noreferrer">
                          <Globe size={14} /> View Project
                        </a>
                      )}
                    </div>
                  ))
                )}

                <button className="btn-add-section" onClick={handleAddProject}>
                  <Plus size={16} /> Add Project
                </button>
              </section>

              {/* Achievements */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Trophy size={20} /> Achievements</h2>
                </div>
                <p className="section-subtitle">
                  Broadcast your triumphs and make a remarkable impression on industry leaders!
                </p>

                {achievements.length === 0 ? (
                  <p className="empty-state">No achievements added yet.</p>
                ) : (
                  achievements.map((ach) => (
                    <div key={ach.id} className="achievement-card">
                      <div className="achievement-header">
                        <h3>{ach.title}</h3>
                        <div className="card-actions">
                          <button className="btn-edit-small" onClick={() => handleEditAchievement(ach)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="btn-delete-small" onClick={() => handleDeleteAchievement(ach.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="achievement-description">{ach.description}</p>
                    </div>
                  ))
                )}

                <button className="btn-add-section" onClick={handleAddAchievement}>
                  <Plus size={16} /> Add Achievement
                </button>
              </section>

              {/* Social Links */}
              <section className="profile-section">
                <div className="section-header">
                  <h2><Globe size={20} /> Social Links</h2>
                  <button className="btn-edit-small" onClick={handleEditSocialLinks}>
                    <Edit2 size={16} />
                  </button>
                </div>

                {hasSocialLinks ? (
                  <div className="social-links-grid">
                    {socialLinks.leetcode && (
                      <a href={`https://leetcode.com/${socialLinks.leetcode}`} className="social-link" target="_blank" rel="noopener noreferrer">
                        <div className="social-icon leetcode-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/>
                          </svg>
                        </div>
                        <div className="social-info">
                          <span className="social-platform">LeetCode</span>
                          <span className="social-username">{socialLinks.leetcode}</span>
                        </div>
                      </a>
                    )}
                    {socialLinks.github && (
                      <a href={`https://github.com/${socialLinks.github}`} className="social-link" target="_blank" rel="noopener noreferrer">
                        <div className="social-icon github-icon"><Github size={20} /></div>
                        <div className="social-info">
                          <span className="social-platform">GitHub</span>
                          <span className="social-username">{socialLinks.github}</span>
                        </div>
                      </a>
                    )}
                    {socialLinks.linkedin && (
                      <a href={`https://linkedin.com/in/${socialLinks.linkedin}`} className="social-link" target="_blank" rel="noopener noreferrer">
                        <div className="social-icon linkedin-icon"><Linkedin size={20} /></div>
                        <div className="social-info">
                          <span className="social-platform">LinkedIn</span>
                          <span className="social-username">{socialLinks.linkedin}</span>
                        </div>
                      </a>
                    )}
                    {socialLinks.website && (
                      <a href={socialLinks.website} className="social-link" target="_blank" rel="noopener noreferrer">
                        <div className="social-icon website-icon"><Globe size={20} /></div>
                        <div className="social-info">
                          <span className="social-platform">Website</span>
                          <span className="social-username">{socialLinks.website}</span>
                        </div>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="empty-state">No social links added yet.</p>
                )}
              </section>

            </div>

            {/* Right Column */}
            <div className="profile-right-column">
              {/* Resume Upload */}
              <section className="profile-section">
                <div className="section-header">
                  <h2>Resume Upload</h2>
                </div>
                <p className="section-subtitle">Upload your latest resume for quick access.</p>
                <label className="upload-button">
                  <Upload size={16} /> {resumeUpload ? "Replace Resume" : "Upload Resume"}
                  <input className="upload-input" type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
                </label>
                <div className="attachments-list">
                  {!resumeUpload ? (
                    <p className="empty-state">No resume uploaded yet.</p>
                  ) : (
                    <div className="attachment-item">
                      <FileText size={20} />
                      <div className="attachment-info">
                        <p className="attachment-name">{resumeUpload.name}</p>
                        <p className="attachment-date">{resumeUpload.uploadDate}</p>
                      </div>
                      <button className="btn-delete-small" onClick={handleResumeDelete}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Skills Earned */}
              <section className="profile-section">
                <div className="section-header">
                  <h2>Skills Earned</h2>
                </div>
                <div className="skills-input-group">
                  <input
                    type="text"
                    className="skill-input"
                    placeholder="Add a skill (e.g., React, Python)"
                    value={skillsEarnedInput}
                    onChange={(e) => setSkillsEarnedInput(e.target.value)}
                    onKeyPress={(e) => { if (e.key === "Enter") handleAddSkill(); }}
                  />
                  <button className="btn-add-skill" onClick={handleAddSkill}>
                    <Plus size={16} />
                  </button>
                </div>
                {skillsEarned.length === 0 ? (
                  <p className="empty-state">No skills earned yet.</p>
                ) : (
                  <div className="skill-tags">
                    {skillsEarned.map((skill, idx) => (
                      <span key={idx} className="skill-tag-editable">
                        {skill}
                        <button className="skill-remove-btn" onClick={() => handleRemoveSkill(idx)}>
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* Resume Builder Details */}
              <section className="profile-section resume-details-section">
                <div className="section-header">
                  <h2><FileText size={20} /> Resume Preview</h2>
                </div>

                {resumeData.personalInfo.fullName ? (
                  <div className="resume-details-card">
                    <div className="resume-details-header">
                      <h3 className="resume-title">{resumeData.personalInfo.fullName}</h3>
                      <span className="template-badge">{resumeTemplates.find((t) => t.id === selectedTemplate)?.name}</span>
                    </div>

                    <div className="resume-details-info">
                      {resumeData.personalInfo.email && (
                        <p className="detail-line">
                          <Mail size={14} /> {resumeData.personalInfo.email}
                        </p>
                      )}
                      {resumeData.personalInfo.phone && (
                        <p className="detail-line">
                          <Phone size={14} /> {resumeData.personalInfo.phone}
                        </p>
                      )}
                      {resumeData.personalInfo.location && (
                        <p className="detail-line">
                          <MapPin size={14} /> {resumeData.personalInfo.location}
                        </p>
                      )}
                    </div>

                    <div className="resume-sections-summary">
                      {workExperiences.length > 0 && (
                        <div className="summary-item">
                          <Briefcase size={16} />
                          <span>{workExperiences.length} Work Experience{workExperiences.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                      {educations.length > 0 && (
                        <div className="summary-item">
                          <Book size={16} />
                          <span>{educations.length} Education{educations.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                      {skillsEarned.length > 0 && (
                        <div className="summary-item">
                          <Award size={16} />
                          <span>{skillsEarned.length} Skill{skillsEarned.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                      {projects.length > 0 && (
                        <div className="summary-item">
                          <Briefcase size={16} />
                          <span>{projects.length} Project{projects.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                      {certificates.length > 0 && (
                        <div className="summary-item">
                          <FileText size={16} />
                          <span>{certificates.length} Certificate{certificates.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                    </div>

                    <button className="btn-edit-resume" onClick={() => navigate('/student/resume/builder')}>
                      <Edit2 size={14} /> Edit Resume
                    </button>
                  </div>
                ) : (
                  <p className="empty-state">No resume details yet. Create your resume to get started!</p>
                )}
              </section>

              {/* Rankings */}
              <section className="profile-section">
                <div className="section-header">
                  <h2>Rankings</h2>
                </div>

                <div className="rankings-list">
                  <div className="ranking-item">
                    <span className="ranking-label">GLOBAL RANK</span>
                    <span className="ranking-value">#{rankings.globalRank.toLocaleString()}</span>
                  </div>
                  <div className="ranking-item">
                    <span className="ranking-label">QUIZ RANK</span>
                    <span className="ranking-value">#{rankings.quizRank}</span>
                  </div>
                  <div className="ranking-item">
                    <span className="ranking-label">ENGINEERING RANK</span>
                    <span className="ranking-value">#{rankings.engineeringRank}</span>
                  </div>
                </div>
              </section>

              {/* Attachments */}
              <section className="profile-section">
                <div className="section-header">
                  <h2>Attachments</h2>
                </div>

                <div className="attachments-list">
                  {attachments.length === 0 ? (
                    <p className="empty-state">No attachments added yet. Click "Generate Insights" to create an AI career insights PDF.</p>
                  ) : (
                    attachments.map((att) => (
                      <div key={att.id} className="attachment-item">
                        <FileText size={20} />
                        <div className="attachment-info">
                          <p className="attachment-name">{att.name}</p>
                          <p className="attachment-date">
                            {att.uploadDate ? new Date(att.uploadDate).toLocaleDateString() : 'N/A'}
                            {att.size ? ` • ${(att.size / 1024).toFixed(1)} KB` : ''}
                          </p>
                        </div>
                        <div className="attachment-actions">
                          <a 
                            href={att.url} 
                            download={att.name}
                            className="btn-download-small" 
                            title="Download"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download size={16} />
                          </a>
                          <button 
                            className="btn-delete-small" 
                            onClick={() => handleDeleteAttachment(att.id)}
                            title="Delete permanently"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Edit Profile Modal */}
          {isEditingProfile && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>Edit Profile</h2>
                  <button className="btn-close" onClick={() => setIsEditingProfile(false)}>
                    <X size={24} />
                  </button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Name</label>
                    <input type="text" value={profileData.username} onChange={(e) => setProfileData({...profileData, username: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={profileData.email} onChange={(e) => setProfileData({...profileData, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input type="text" value={profileData.location} onChange={(e) => setProfileData({...profileData, location: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>College</label>
                    <input type="text" value={profileData.college} onChange={(e) => setProfileData({...profileData, college: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Bio</label>
                    <textarea value={profileData.bio} onChange={(e) => setProfileData({...profileData, bio: e.target.value})} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setIsEditingProfile(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleProfileUpdate} disabled={isSavingProfile}>
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Work Experience Modal */}
          {showWorkModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>{editingWork ? "Edit" : "Add"} Work Experience</h2>
                  <button className="btn-close" onClick={() => setShowWorkModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Company</label>
                    <input type="text" value={workForm.company} onChange={(e) => setWorkForm({...workForm, company: e.target.value})} placeholder="Company name" />
                  </div>
                  <div className="form-group">
                    <label>Position</label>
                    <input type="text" value={workForm.position} onChange={(e) => setWorkForm({...workForm, position: e.target.value})} placeholder="Job title" />
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input type="text" value={workForm.duration} onChange={(e) => setWorkForm({...workForm, duration: e.target.value})} placeholder="e.g., 2024 - Present" />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={workForm.description} onChange={(e) => setWorkForm({...workForm, description: e.target.value})} placeholder="Describe your role and achievements" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowWorkModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveWork}>Save Work Experience</button>
                </div>
              </div>
            </div>
          )}

          {/* Add Certificate Modal */}
          {showCertModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>{editingCertificate ? "Edit" : "Add"} Certificate</h2>
                  <button className="btn-close" onClick={() => setShowCertModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Certificate Title <span style={{color: 'red'}}>*</span></label>
                    <input type="text" value={certForm.title} onChange={(e) => setCertForm({...certForm, title: e.target.value})} placeholder="Certificate title" />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" value={certForm.description} onChange={(e) => setCertForm({...certForm, description: e.target.value})} placeholder="Brief description" />
                  </div>
                  <div className="form-group">
                    <label>Issuing Organization <span style={{color: 'red'}}>*</span></label>
                    <input type="text" value={certForm.issuer} onChange={(e) => setCertForm({...certForm, issuer: e.target.value})} placeholder="Organization name" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowCertModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveCertificate}>Save Certificate</button>
                </div>
              </div>
            </div>
          )}

          {/* Add Project Modal */}
          {showProjectModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>{editingProject ? "Edit" : "Add"} Project</h2>
                  <button className="btn-close" onClick={() => setShowProjectModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Project Title</label>
                    <input type="text" value={projectForm.title} onChange={(e) => setProjectForm({...projectForm, title: e.target.value})} placeholder="Project title" />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={projectForm.description} onChange={(e) => setProjectForm({...projectForm, description: e.target.value})} placeholder="Describe your project" />
                  </div>
                  <div className="form-group">
                    <label>Technologies Used</label>
                    <input type="text" value={projectForm.technologies} onChange={(e) => setProjectForm({...projectForm, technologies: e.target.value})} placeholder="e.g., React, Node.js, MongoDB" />
                  </div>
                  <div className="form-group">
                    <label>Project Link</label>
                    <input type="url" value={projectForm.link} onChange={(e) => setProjectForm({...projectForm, link: e.target.value})} placeholder="https://..." />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowProjectModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveProject}>Save Project</button>
                </div>
              </div>
            </div>
          )}

          {/* Add Achievement Modal */}
          {showAchievementModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>{editingAchievement ? "Edit" : "Add"} Achievement</h2>
                  <button className="btn-close" onClick={() => setShowAchievementModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Achievement Title</label>
                    <input type="text" value={achievementForm.title} onChange={(e) => setAchievementForm({...achievementForm, title: e.target.value})} placeholder="Achievement title" />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={achievementForm.description} onChange={(e) => setAchievementForm({...achievementForm, description: e.target.value})} placeholder="Describe your achievement" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowAchievementModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveAchievement}>Save Achievement</button>
                </div>
              </div>
            </div>
          )}

          {/* Add Responsibility Modal */}
          {showResponsibilityModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>{editingResponsibility ? "Edit" : "Add"} Responsibility</h2>
                  <button className="btn-close" onClick={() => setShowResponsibilityModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Responsibility Title <span style={{color: 'red'}}>*</span></label>
                    <input type="text" value={responsibilityForm.title} onChange={(e) => setResponsibilityForm({...responsibilityForm, title: e.target.value})} placeholder="Responsibility title" />
                  </div>
                  <div className="form-group">
                    <label>Organization <span style={{color: 'red'}}>*</span></label>
                    <input type="text" value={responsibilityForm.organization} onChange={(e) => setResponsibilityForm({...responsibilityForm, organization: e.target.value})} placeholder="Organization name" />
                  </div>
                  <div className="form-group">
                    <label>Description <span style={{color: 'red'}}>*</span></label>
                    <textarea value={responsibilityForm.description} onChange={(e) => setResponsibilityForm({...responsibilityForm, description: e.target.value})} placeholder="Describe the responsibility" />
                  </div>
                  <div className="form-group">
                    <label>Start Date <span style={{color: 'red'}}>*</span></label>
                    <input type="text" value={responsibilityForm.startDate} onChange={(e) => setResponsibilityForm({...responsibilityForm, startDate: e.target.value})} placeholder="Start date" />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input type="text" value={responsibilityForm.endDate} onChange={(e) => setResponsibilityForm({...responsibilityForm, endDate: e.target.value})} placeholder="End date" />
                  </div>
                  <div className="form-group">
                    <label style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <input type="checkbox" checked={responsibilityForm.current} onChange={(e) => setResponsibilityForm({...responsibilityForm, current: e.target.checked})} />
                      Currently working on this
                    </label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowResponsibilityModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveResponsibility}>Save Responsibility</button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Social Links Modal */}
          {showSocialModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>Edit Social Links</h2>
                  <button className="btn-close" onClick={() => setShowSocialModal(false)}><X size={24} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>LeetCode Username</label>
                    <input type="text" value={socialForm.leetcode} onChange={(e) => setSocialForm({...socialForm, leetcode: e.target.value})} placeholder="your_leetcode_username" />
                  </div>
                  <div className="form-group">
                    <label>GitHub Username</label>
                    <input type="text" value={socialForm.github} onChange={(e) => setSocialForm({...socialForm, github: e.target.value})} placeholder="your_github_username" />
                  </div>
                  <div className="form-group">
                    <label>LinkedIn Username</label>
                    <input type="text" value={socialForm.linkedin} onChange={(e) => setSocialForm({...socialForm, linkedin: e.target.value})} placeholder="your_linkedin_username" />
                  </div>
                  <div className="form-group">
                    <label>Website URL</label>
                    <input type="url" value={socialForm.website} onChange={(e) => setSocialForm({...socialForm, website: e.target.value})} placeholder="https://yourwebsite.com" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-cancel" onClick={() => setShowSocialModal(false)}>Cancel</button>
                  <button className="btn-save" onClick={handleSaveSocialLinks}>Save Social Links</button>
                </div>
              </div>
            </div>
          )}

          {/* Resume Builder Modal */}
          {showResumeBuilder && (
            <div className="modal-overlay resume-builder-overlay">
              <div className="modal-content resume-builder-modal">
                <div className="modal-header">
                  <h2>Create Professional Resume</h2>
                  <button className="btn-close" onClick={() => setShowResumeBuilder(false)}><X size={24} /></button>
                </div>

                <div className="resume-builder-container">
                  <div className="resume-builder-sidebar">
                    <div className="builder-section">
                      <h3 className="builder-section-title"><FileText size={18} /> Choose Template</h3>
                      <div className="template-grid-builder">
                        {resumeTemplates.map((template) => (
                          <div key={template.id} className={`template-card-builder ${selectedTemplate === template.id ? "active" : ""}`} onClick={() => setSelectedTemplate(template.id)}>
                            <div className="template-preview-icon"><FileText size={32} /></div>
                            <h4>{template.name}</h4>
                            <p>{template.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="builder-section">
                      <h3 className="builder-section-title"><User size={18} /> Personal Information</h3>
                      <div className="form-group">
                        <input type="text" placeholder="Full Name" value={resumeData.personalInfo.fullName} onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, fullName: e.target.value}})} />
                      </div>
                      <div className="form-group">
                        <input type="email" placeholder="Email" value={resumeData.personalInfo.email} onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, email: e.target.value}})} />
                      </div>
                      <div className="form-group">
                        <input type="tel" placeholder="Phone Number" value={resumeData.personalInfo.phone} onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, phone: e.target.value}})} />
                      </div>
                      <div className="form-group">
                        <input type="text" placeholder="Location" value={resumeData.personalInfo.location} onChange={(e) => setResumeData({...resumeData, personalInfo: {...resumeData.personalInfo, location: e.target.value}})} />
                      </div>
                    </div>

                    <div className="builder-section">
                      <h3 className="builder-section-title"><Briefcase size={18} /> Professional Summary</h3>
                      <div className="form-group">
                        <textarea placeholder="Write a brief summary..." rows="4" value={resumeData.summary} onChange={(e) => setResumeData({...resumeData, summary: e.target.value})} />
                      </div>
                    </div>

                    <div className="builder-actions">
                      <button className="btn-preview-resume" onClick={handlePreviewResume}><FileText size={16} /> Preview Resume</button>
                      <button className="btn-download-resume" onClick={handleDownloadPDF} disabled={isGeneratingPDF}>
                        <Download size={16} /> {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
                      </button>
                      <button className="btn-save-resume" onClick={handleSaveResume} disabled={isSavingResume}>
                        <Save size={16} /> {isSavingResume ? 'Saving...' : resumeId ? 'Update Resume' : 'Save Resume'}
                      </button>
                    </div>
                  </div>

                  <div className="resume-preview-container">
                    <div className="resume-preview-header">
                      <h3>Live Preview</h3>
                      <span className="template-name-badge">{resumeTemplates.find((t) => t.id === selectedTemplate)?.name}</span>
                    </div>

                    <div className={`resume-preview-page template-${selectedTemplate}`}>
                      <div className="resume-preview-header-section">
                        <h1 className="resume-name">{resumeData.personalInfo.fullName || "Your Name"}</h1>
                        <div className="resume-contact-info">
                          {resumeData.personalInfo.email && <span><Mail size={14} /> {resumeData.personalInfo.email}</span>}
                          {resumeData.personalInfo.phone && <span><Phone size={14} /> {resumeData.personalInfo.phone}</span>}
                          {resumeData.personalInfo.location && <span><MapPin size={14} /> {resumeData.personalInfo.location}</span>}
                        </div>
                      </div>

                      {resumeData.summary && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Professional Summary</h2>
                          <p className="resume-summary-text">{resumeData.summary}</p>
                        </div>
                      )}

                      {workExperiences.length > 0 && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Work Experience</h2>
                          {workExperiences.map((exp) => (
                            <div key={exp.id} className="resume-entry">
                              <div className="resume-entry-header">
                                <div>
                                  <h3 className="resume-entry-title">{exp.position}</h3>
                                  <p className="resume-company">{exp.company}</p>
                                </div>
                                <span className="resume-entry-date">{exp.duration}</span>
                              </div>
                              <p className="resume-entry-description">{exp.description}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {hasEducation && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Education</h2>
                          <div className="resume-entry">
                            <div className="resume-entry-header">
                              <div>
                                <h3 className="resume-entry-title">{education.degree}{education.field ? ` in ${education.field}` : ""}</h3>
                                <p className="resume-school">{education.school}</p>
                              </div>
                              <span className="resume-entry-date">{education.startYear}{education.endYear ? ` - ${education.endYear}` : ""}</span>
                            </div>
                            <p className="resume-entry-description">CGPA: {education.cgpa} | Grade: {education.grade}</p>
                          </div>
                        </div>
                      )}

                      {education?.skills?.length > 0 && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Skills</h2>
                          <div className="resume-skills-grid">
                            {education.skills.map((skill, idx) => (<span key={idx} className="resume-skill-tag">{skill}</span>))}
                          </div>
                        </div>
                      )}

                      {projects.length > 0 && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Projects</h2>
                          {projects.map((proj) => (
                            <div key={proj.id} className="resume-entry">
                              <div className="resume-entry-header">
                                <h3 className="resume-entry-title">{proj.title}</h3>
                              </div>
                              <p className="resume-entry-description">{proj.description}</p>
                              {proj.technologies && <p className="resume-tech-stack"><strong>Technologies:</strong> {proj.technologies}</p>}
                            </div>
                          ))}
                        </div>
                      )}

                      {certificates.length > 0 && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Certifications</h2>
                          {certificates.map((cert) => (
                            <div key={cert.id} className="resume-entry-compact">
                              <h4 className="resume-cert-title">{cert.title}</h4>
                              <p className="resume-cert-issuer">{cert.issuer}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {achievements.length > 0 && (
                        <div className="resume-preview-section">
                          <h2 className="resume-section-title">Achievements</h2>
                          <ul className="resume-achievements-list">
                            {achievements.map((ach) => (
                              <li key={ach.id} className="resume-achievement-item"><strong>{ach.title}</strong> - {ach.description}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProfileNew;
