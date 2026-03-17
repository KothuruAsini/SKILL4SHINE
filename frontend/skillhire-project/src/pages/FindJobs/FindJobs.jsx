import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import CompanyCard from '../../components/CompanyCard';
import CompanyModal from '../../components/CompanyModal';
import { Search, Filter, Briefcase, Building2, TrendingUp, Users } from 'lucide-react';
import './FindJobs.css';

// Default API URL - can be overridden by environment variable
const FIND_JOBS_API_BASE_URL = import.meta.env.VITE_API_BASE || 'http://localhost:8000';
const FIND_JOBS_API_PREFIX = `${FIND_JOBS_API_BASE_URL}/api/jobs`;

const INITIAL_FILTER_STATE = {
  role: '',
  experience_level: '',
  work_mode: '',
  job_type: '',
  company: '',
  location: '',
  search: ''
};

// Default filter options (fallback if API fails)
const DEFAULT_FILTERS = {
  roles: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer', 'Product Manager', 'UI/UX Designer', 'Mobile Developer', 'Software Engineer'],
  experience_levels: ['entry', 'mid', 'senior', 'lead'],
  work_modes: ['remote', 'onsite', 'hybrid'],
  job_types: ['full_time', 'part_time', 'contract', 'internship'],
  companies: ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Tesla', 'Uber', 'Shopify', 'Stripe'],
  locations: ['Mountain View, CA', 'Redmond, WA', 'Seattle, WA', 'Menlo Park, CA', 'Los Gatos, CA', 'Cupertino, CA', 'San Francisco, CA', 'Austin, TX', 'Ottawa, Canada']
};

const JobAppLogo = ({ company, logoUrl }) => {
  const [failedUrls, setFailedUrls] = useState(new Set());
  const companyDomain = (company || '').trim().toLowerCase().replace(/\s+/g, '');

  const candidates = [];
  if (logoUrl && !logoUrl.includes('logo.clearbit.com') && !failedUrls.has(logoUrl)) {
    candidates.push(logoUrl);
  }
  if (companyDomain) {
    const fallback = `https://unavatar.io/${companyDomain}.com`;
    if (!failedUrls.has(fallback)) candidates.push(fallback);
  }

  const src = candidates[0] || null;

  return (
    <div className="w-12 h-12 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
      {src ? (
        <img
          src={src}
          alt={company}
          className="w-full h-full object-contain p-1"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrls(prev => new Set([...prev, src]))}
        />
      ) : (
        <span className="text-lg font-bold text-blue-600">
          {(company || 'C')[0].toUpperCase()}
        </span>
      )}
    </div>
  );
};

const FindJobs = ({ user, onLogout }) => {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'certs' | 'interns'
  const [jobs, setJobs] = useState([]);
  const [certs, setCerts] = useState([]);
  const [internships, setInternships] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [statistics, setStatistics] = useState({
    total_positions: 0,
    total_companies: 0,
    user_applications: 0,
    active_placements: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState(INITIAL_FILTER_STATE);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationData, setApplicationData] = useState({
    cover_letter: '',
    resume_url: ''
  });
  const [myApplicationsView, setMyApplicationsView] = useState(false);
  const [myApplications, setMyApplications] = useState([]);
  const [applying, setApplying] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  let storedUser = null;
  try {
    storedUser = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    storedUser = null;
  }

  const username =
    localStorage.getItem('username') ||
    user?.username ||
    storedUser?.username ||
    storedUser?.name ||
    '';
  const userId =
    localStorage.getItem('user_id') ||
    localStorage.getItem('userId') ||
    user?.id ||
    storedUser?.id ||
    storedUser?.user_id ||
    storedUser?.userId ||
    '';
  const email =
    localStorage.getItem('email') ||
    user?.email ||
    storedUser?.email ||
    '';
  const authToken =
    localStorage.getItem('token') ||
    storedUser?.token ||
    user?.token ||
    '';

  const getJsonHeaders = () => {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers.Authorization = `Token ${authToken}`;
    }
    return headers;
  };

  const activeFilterCount = Object.values(selectedFilters).filter(Boolean).length;

  // Initial data fetch
  const fetchStatistics = useCallback(async () => {
    try {
      const response = await fetch(`${FIND_JOBS_API_PREFIX}/statistics/?username=${username}`);
      const data = await response.json();
      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  }, [username]);

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

const fetchData = useCallback(async (endpoint, filters, setter) => {
  try {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (typeof value === 'string' && value.trim()) {
        params.append(key, value.trim());
      }
    });
    const query = params.toString() ? `?${params.toString()}` : '';
    const primaryUrl = `${API_BASE}${endpoint}${query}`;
    const fallbackEndpoint = endpoint.startsWith('/api/') ? `/auth${endpoint}` : endpoint;
    const fallbackUrl = `${API_BASE}${fallbackEndpoint}${query}`;

    let response = await fetch(primaryUrl);
    if (!response.ok) {
      response = await fetch(fallbackUrl);
    }

    const data = await response.json();
    
    if (data.success) {
      const payload = data.jobs ?? data.certifications ?? data.internships ?? [];
      setter(Array.isArray(payload) ? payload : []);
    } else {
      setter([]);
    }
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    setter([]);
  } finally {
    setLoading(false);
  }
}, [API_BASE]);

const fetchJobs = useCallback((filters) => fetchData('/api/jobs/', filters, setJobs), [fetchData]);
const fetchCerts = useCallback((filters) => fetchData('/api/certifications/', filters, setCerts), [fetchData]);
const fetchInternships = useCallback((filters) => fetchData('/api/internships/', filters, setInternships), [fetchData]);

  const fetchFilters = useCallback(async () => {
    try {
      setFilterLoading(true);
      const primaryUrl = `${FIND_JOBS_API_PREFIX}/filters/`;
      const fallbackUrl = `${FIND_JOBS_API_BASE_URL}/auth/api/jobs/filters/`;
      let response = await fetch(primaryUrl);
      if (!response.ok) {
        response = await fetch(fallbackUrl);
      }
      const data = await response.json();

      if (data.success && data.filters) {
        setFilters({
          roles: Array.isArray(data.filters.roles) ? data.filters.roles : DEFAULT_FILTERS.roles,
          experience_levels: Array.isArray(data.filters.experience_levels) ? data.filters.experience_levels : DEFAULT_FILTERS.experience_levels,
          work_modes: Array.isArray(data.filters.work_modes) ? data.filters.work_modes : DEFAULT_FILTERS.work_modes,
          job_types: Array.isArray(data.filters.job_types) ? data.filters.job_types : DEFAULT_FILTERS.job_types,
          companies: Array.isArray(data.filters.companies) ? data.filters.companies : DEFAULT_FILTERS.companies,
          locations: Array.isArray(data.filters.locations) ? data.filters.locations : DEFAULT_FILTERS.locations
        });
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
      // Keep default filters on error
    } finally {
      setFilterLoading(false);
    }
  }, []);

  const fetchMyApplications = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (username) params.append('username', username);
      if (userId) params.append('user_id', String(userId));
      if (email) params.append('email', email);

      const query = params.toString();
      const primaryUrl = `${FIND_JOBS_API_PREFIX}/my-applications/${query ? `?${query}` : ''}`;
      const fallbackUrl = `${FIND_JOBS_API_BASE_URL}/auth/api/jobs/my-applications/${query ? `?${query}` : ''}`;
      let response = await fetch(primaryUrl);
      if (!response.ok) {
        response = await fetch(fallbackUrl);
      }
      const data = await response.json();
      if (data.success) {
        setMyApplications(data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  }, [username, userId, email]);

  useEffect(() => {
    fetchFilters();
    fetchStatistics();
  }, [fetchFilters, fetchStatistics]);

  // Fetch jobs when filters change
useEffect(() => {
    if (myApplicationsView) {
      fetchMyApplications();
      return;
    }

    const timer = setTimeout(() => {
      switch (activeTab) {
        case 'jobs':
          fetchJobs(selectedFilters);
          break;
        case 'certs':
          fetchCerts(selectedFilters);
          break;
        case 'interns':
          fetchInternships(selectedFilters);
          break;
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [activeTab, selectedFilters, myApplicationsView, fetchJobs, fetchCerts, fetchInternships, fetchMyApplications]);

  const handleFilterChange = (filterKey, value) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const handleSearchChange = (e) => {
    setSelectedFilters(prev => ({
      ...prev,
      search: e.target.value
    }));
  };

  const handleSearch = () => {
    switch (activeTab) {
      case 'jobs':
        fetchJobs(selectedFilters);
        break;
      case 'certs':
        fetchCerts(selectedFilters);
        break;
      case 'interns':
        fetchInternships(selectedFilters);
        break;
    }
  };

  const clearFilters = () => {
    const clearedFilters = { ...INITIAL_FILTER_STATE };
    setSelectedFilters(clearedFilters);

    switch (activeTab) {
      case 'jobs':
        fetchJobs(clearedFilters);
        break;
      case 'certs':
        fetchCerts(clearedFilters);
        break;
      case 'interns':
        fetchInternships(clearedFilters);
        break;
      default:
        fetchJobs(clearedFilters);
        break;
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'jobs':
        return jobs;
      case 'certs':
        return certs;
      case 'interns':
        return internships;
      default:
        return jobs;
    }
  };

  const openApplicationModal = (job) => {
    setSelectedJob(job);
    setApplicationData({ cover_letter: '', resume_url: '' });
    setShowApplicationModal(true);
  };

  const closeApplicationModal = () => {
    setShowApplicationModal(false);
    setSelectedJob(null);
    setApplicationData({ cover_letter: '', resume_url: '' });
  };

  const handleApply = async () => {
    if (!selectedJob) return;
    try {
      setApplying(true);
      const response = await fetch(`${FIND_JOBS_API_PREFIX}/apply/`, {
        method: 'POST',
        headers: getJsonHeaders(),
        body: JSON.stringify({
          username: username,
          user_id: userId,
          email: email,
          job_id: selectedJob.id,
          cover_letter: applicationData.cover_letter,
          resume_url: applicationData.resume_url
        })
      });
      const data = await response.json();
      if (data.success) {
        alert('Application submitted successfully!');
        closeApplicationModal();
        fetchJobs(selectedFilters);
      } else {
        alert(data.error || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      alert('Error submitting application');
    } finally {
      setApplying(false);
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;
    try {
      const response = await fetch(`${FIND_JOBS_API_PREFIX}/withdraw/`, {
        method: 'POST',
        headers: getJsonHeaders(),
        body: JSON.stringify({
          username: username,
          user_id: userId,
          email: email,
          application_id: applicationId
        })
      });
      const data = await response.json();
      if (data.success) {
        alert('Application withdrawn successfully');
        fetchMyApplications();
      } else {
        alert(data.error || 'Failed to withdraw application');
      }
    } catch (error) {
      console.error('Error withdrawing application:', error);
      alert('Error withdrawing application');
    }
  };

  const getExperienceLevelLabel = (level) => {
    const labels = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead/Principal'
    };
    return labels[level] || level;
  };

  const getWorkModeLabel = (mode) => {
    const labels = {
      'remote': 'Remote',
      'onsite': 'On-site',
      'hybrid': 'Hybrid'
    };
    return labels[mode] || mode;
  };

  const getJobTypeLabel = (type) => {
    const labels = {
      'full_time': 'Full Time',
      'part_time': 'Part Time',
      'contract': 'Contract',
      'internship': 'Internship'
    };
    return labels[type] || type;
  };

  const getStatusLabel = (status) => {
    const labels = {
      'pending': 'Pending',
      'reviewing': 'Under Review',
      'shortlisted': 'Shortlisted',
      'interview': 'Interview Scheduled',
      'offered': 'Offer Received',
      'rejected': 'Rejected',
      'withdrawn': 'Withdrawn'
    };
    return labels[status] || status;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const handleViewDetails = (job) => {
    setSelectedJob(job);
  };

  const handleCloseModal = () => {
    setSelectedJob(null);
  };

  const getApplicationRedirectUrl = (job) => {
    if (!job) return '';

    const generatedJobSearchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${job.title || ''} ${job.company || ''}`.trim())}&location=${encodeURIComponent(job.location || '')}`;

    return [
      job.official_url,
      job.official_website,
      job.job_url,
      job.apply_url,
      job.application_url,
      job.website,
      generatedJobSearchUrl,
    ].find((value) => typeof value === 'string' && value.trim()) || '';
  };

  const trackExternalApplication = async (job, url) => {
    try {
      if (!username && !userId && !email) {
        return { success: false, error: 'Please log in again to track applications.' };
      }

      const payload = {
        username: username,
        user_id: userId,
        email: email,
        job_id: job.id,
        cover_letter: `External application link opened: ${url}`,
        resume_url: ''
      };

      let response = await fetch(`${FIND_JOBS_API_PREFIX}/apply/`, {
        method: 'POST',
        headers: getJsonHeaders(),
        body: JSON.stringify(payload)
      });

      // Only try alternate prefix for server/network style failures, not expected 4xx business errors.
      if (!response.ok && response.status >= 500) {
        response = await fetch(`${FIND_JOBS_API_BASE_URL}/auth/api/jobs/apply/`, {
          method: 'POST',
          headers: getJsonHeaders(),
          body: JSON.stringify(payload)
        });
      }

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = { success: false, error: 'Unexpected server response.' };
      }

      // Already-applied should be treated as a successful tracked state.
      if (data.success || (data.error && String(data.error).toLowerCase().includes('already applied'))) {
        fetchStatistics();
        fetchMyApplications();
        return { success: true };
      }

      return {
        success: false,
        error: data?.error || `Request failed with status ${response.status}`
      };
    } catch (error) {
      console.error('Error tracking external application:', error);
      return { success: false, error: 'Network error. Please check backend server.' };
    }
  };

  const appliedJobMap = useMemo(() => {
    const map = new Map();
    myApplications.forEach(app => map.set(String(app.job.id), app.id));
    return map;
  }, [myApplications]);

  const handleToggleApplied = async (job) => {
    if (appliedJobMap.has(String(job.id))) {
      // Currently applied → withdraw silently (toggle off)
      const appId = appliedJobMap.get(String(job.id));
      try {
        const response = await fetch(`${FIND_JOBS_API_PREFIX}/withdraw/`, {
          method: 'POST',
          headers: getJsonHeaders(),
          body: JSON.stringify({ username, user_id: userId, email, application_id: appId })
        });
        const data = await response.json();
        if (data.success) {
          fetchMyApplications();
          fetchStatistics();
        } else {
          alert(data.error || 'Failed to remove application.');
        }
      } catch {
        alert('Network error. Please try again.');
      }
    } else {
      // Not applied → mark as applied (toggle on)
      const applicationUrl = getApplicationRedirectUrl(job);
      const result = await trackExternalApplication(job, applicationUrl || 'No URL provided');
      if (!result.success) {
        alert(result.error || 'Could not mark as applied.');
      }
    }
  };

  const handleApplyFromModal = (job, options = {}) => {
    if (options.external) {
      trackExternalApplication(job, options.url || '');
    } else {
      openApplicationModal(job);
    }
    setSelectedJob(null);
  };

  return (
    <div className="placements-hub-page">
      <Sidebar user={user} onLogout={onLogout} onExpandChange={setSidebarExpanded} />
      <div className={`placements-hub-main${sidebarExpanded ? " sidebar-expanded" : ""}`}>
        <Topbar
          user={user}
          username={user?.username || username}
          onLogout={onLogout}
          sidebarExpanded={sidebarExpanded}
        />
        <div className="placements-hub-container">
          {/* Page Header with Stats */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-6">
            <div className="mb-6">
  <h1 className="text-4xl font-black text-blue-700 mb-2">
                Career Hub
              </h1>
              <p className="text-gray-600 text-lg">Find Jobs, Certifications & Internships</p>
            </div>

            {/* Tabs */}
            <div className="flex bg-white rounded-xl p-1 mb-6 shadow-sm border border-gray-200">
              <button 
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center gap-2 justify-center ${activeTab === 'jobs' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'}`}
                onClick={() => setActiveTab('jobs')}
              >
                💼 Jobs
              </button>
              <button 
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center gap-2 justify-center ${activeTab === 'certs' ? 'bg-green-600 text-white shadow-md' : 'text-gray-700 hover:text-green-600 hover:bg-green-50'}`}
                onClick={() => setActiveTab('certs')}
              >
                🏆 Certifications
              </button>
              <button 
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center gap-2 justify-center ${activeTab === 'interns' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'}`}
                onClick={() => setActiveTab('interns')}
              >
                👨‍💼 Internships
              </button>
            </div>

            {/* Statistics Dashboard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-500 bg-opacity-20 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">{statistics.total_positions}</div>
                    <div className="text-sm text-gray-600 font-medium">Total Positions</div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border border-orange-200 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-500 bg-opacity-20 rounded-xl flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">{statistics.total_companies}</div>
                    <div className="text-sm text-gray-600 font-medium">Top Companies</div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border border-green-200 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-500 bg-opacity-20 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-7 h-7 text-green-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">{statistics.user_applications}</div>
                    <div className="text-sm text-gray-600 font-medium">Your Applications</div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-purple-500 bg-opacity-20 rounded-xl flex items-center justify-center">
                    <Users className="w-7 h-7 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">{statistics.active_placements}</div>
                    <div className="text-sm text-gray-600 font-medium">Active Placements</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-4 mb-6">
            <button 
              className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
                !myApplicationsView 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30' 
                  : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-blue-400'
              }`}
              onClick={() => setMyApplicationsView(false)}
            >
              🔍 Browse All Jobs
            </button>
            <button 
              className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
                myApplicationsView 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30' 
                  : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-blue-400'
              }`}
              onClick={() => setMyApplicationsView(true)}
            >
              📊 My Applications
            </button>
          </div>

          {!myApplicationsView ? (
            <>
              {/* Filters Section */}
              <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-blue-600" />
                    Filter Jobs
                  </h3>
                  {filterLoading && <span className="text-xs text-gray-500">Loading filters...</span>}
                  {activeFilterCount > 0 && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                      {activeFilterCount} active
                    </span>
                  )}
                </div>

                {/* Search Bar */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by title, company, or location"
                      value={selectedFilters.search}
                      onChange={handleSearchChange}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                {/* Filters Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                  {/* Role Filter */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Role</label>
                    <select 
                      value={selectedFilters.role} 
                      onChange={(e) => handleFilterChange('role', e.target.value)}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="">All Roles</option>
                      {filters.roles && filters.roles.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>

                  {/* Experience Level Filter */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Experience</label>
                    <select 
                      value={selectedFilters.experience_level} 
                      onChange={(e) => handleFilterChange('experience_level', e.target.value)}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="">All Levels</option>
                      {filters.experience_levels && filters.experience_levels.map(level => (
                        <option key={level} value={level}>
                          {getExperienceLevelLabel(level)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Work Mode Filter */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Work Mode</label>
                    <select 
                      value={selectedFilters.work_mode} 
                      onChange={(e) => handleFilterChange('work_mode', e.target.value)}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="">All Modes</option>
                      {filters.work_modes && filters.work_modes.map(mode => (
                        <option key={mode} value={mode}>
                          {getWorkModeLabel(mode)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Job Type Filter */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Job Type</label>
                    <select 
                      value={selectedFilters.job_type} 
                      onChange={(e) => handleFilterChange('job_type', e.target.value)}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="">All Types</option>
                      {filters.job_types && filters.job_types.map(type => (
                        <option key={type} value={type}>
                          {getJobTypeLabel(type)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Company Filter */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Company</label>
                    <select 
                      value={selectedFilters.company} 
                      onChange={(e) => handleFilterChange('company', e.target.value)}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="">All Companies</option>
                      {filters.companies && filters.companies.map(company => (
                        <option key={company} value={company}>{company}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Filter Actions */}
                <div className="flex gap-3">
                  <button 
                    onClick={clearFilters} 
                    className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
                  >
                    Clear All
                  </button>
                  <button 
                    onClick={handleSearch} 
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>

              {/* Jobs Grid */}
              <div className="mt-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {loading ? 'Loading...' : `${getCurrentData().length} Opportunities`}
                </h2>

                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  </div>
                ) : getCurrentData().length === 0 ? (
                  <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <p className="text-gray-600 text-lg">No jobs found. Try adjusting your filters.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
{getCurrentData().map(item => (
                      <CompanyCard 
                        key={item.id} 
                        company={item} 
                        onViewDetails={handleViewDetails}
                        isApplied={activeTab === 'jobs' ? appliedJobMap.has(String(item.id)) : false}
                        onToggleApplied={activeTab === 'jobs' ? handleToggleApplied : undefined}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* My Applications View */
            <div className="max-w-6xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Applications</h2>
                <p className="text-gray-600">{myApplications.length} applications submitted</p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : myApplications.length === 0 ? (
                <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="text-gray-600 text-lg mb-4">No applications yet. Start exploring opportunities!</p>
                  <button 
                    onClick={() => setMyApplicationsView(false)} 
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myApplications.map(app => (
                    <div key={app.id} className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-3 flex-1">
                          <JobAppLogo company={app.job.company} logoUrl={app.job.company_logo} />
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{app.job.title}</h3>
                            <p className="text-sm text-gray-600">{app.job.company}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                          app.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          app.status === 'reviewing' ? 'bg-blue-100 text-blue-700' :
                          app.status === 'shortlisted' ? 'bg-green-100 text-green-700' :
                          app.status === 'interview' ? 'bg-purple-100 text-purple-700' :
                          app.status === 'offered' ? 'bg-emerald-100 text-emerald-700' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {getStatusLabel(app.status)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4 pb-4 border-b border-gray-200">
                        <div>📍 {app.job.location}</div>
                        <div>💼 {getJobTypeLabel(app.job.job_type)}</div>
                        {app.job.salary_range && <div>💰 {app.job.salary_range}</div>}
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-gray-500">Applied {formatDate(app.applied_at)}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const url = getApplicationRedirectUrl(app.job);
                              if (url) {
                                window.open(url, '_blank', 'noopener,noreferrer');
                              } else {
                                alert('No application URL is available for this job.');
                              }
                            }}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                          >
                            View Application
                          </button>
                          {app.status !== 'withdrawn' && app.status !== 'rejected' && (
                            <button 
                              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors"
                              onClick={() => handleWithdraw(app.id)}
                            >
                              Withdraw
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>


      {selectedJob && (
        <CompanyModal 
          company={selectedJob} 
          onClose={handleCloseModal}
          onApply={handleApplyFromModal}
        />
      )}

      {/* Application Modal */}
      {showApplicationModal && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4" onClick={closeApplicationModal}>
          <div className="bg-white rounded-xl max-w-2xl w-full shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Apply to {selectedJob.title}</h2>
                <button 
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg" 
                  onClick={closeApplicationModal}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <strong className="text-gray-900">{selectedJob.company}</strong>
                  <span className="text-gray-600">{selectedJob.location}</span>
                </div>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>{getWorkModeLabel(selectedJob.work_mode)}</span>
                  <span>{getJobTypeLabel(selectedJob.job_type)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Resume URL</label>
                  <input
                    type="url"
                    placeholder="https://your-resume-url.com/resume.pdf"
                    value={applicationData.resume_url}
                    onChange={(e) => setApplicationData(prev => ({
                      ...prev,
                      resume_url: e.target.value
                    }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Cover Letter</label>
                  <textarea
                    rows="5"
                    placeholder="Why are you interested in this position?"
                    value={applicationData.cover_letter}
                    onChange={(e) => setApplicationData(prev => ({
                      ...prev,
                      cover_letter: e.target.value
                    }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button 
                className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors" 
                onClick={closeApplicationModal}
              >
                Cancel
              </button>
              <button 
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindJobs;

