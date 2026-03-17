import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ResumeHistory.css';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import Footer from '../../components/Footer';
import {
  FileText,
  Download,
  Eye,
  Trash2,
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  Grid,
  List,
} from 'lucide-react';

const ResumeHistory = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [filterTemplate, setFilterTemplate] = useState('all');

  const getUserId = () => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return null;
    try {
      const parsed = JSON.parse(storedUser);
      return parsed.id || parsed.user_id || null;
    } catch (error) {
      return null;
    }
  };

  const getAuthToken = () => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return null;
    try {
      const parsed = JSON.parse(storedUser);
      return parsed.token || parsed.access || null;
    } catch (error) {
      return null;
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const userId = getUserId();
      const token = getAuthToken();

      if (!userId) {
        console.error('No user ID found');
        return;
      }

      const response = await fetch(`http://localhost:8000/api/resume/list/${userId}/`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch resumes');
      }

      const data = await response.json();
      setResumes(data.resumes || []);
    } catch (error) {
      console.error('Error fetching resumes:', error);
      alert('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`http://localhost:8000/api/resume/delete/${resumeId}/`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete resume');
      }

      alert('Resume deleted successfully!');
      fetchResumes();
    } catch (error) {
      console.error('Error deleting resume:', error);
      alert('Failed to delete resume');
    }
  };

  const handleViewResume = (resumeId) => {
    navigate(`/student/resume/builder?id=${resumeId}`);
  };

  const handleDownloadResume = async (resume) => {
    try {
      // Create a temporary element to render resume for PDF generation
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = resume.preview || '';
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      document.body.appendChild(tempDiv);

      // Use html2pdf if available
      if (window.html2pdf) {
        const opt = {
          margin: 10,
          filename: `Resume_${resume.id}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        await window.html2pdf().set(opt).from(tempDiv).save();
      } else {
        alert('Download functionality is loading...');
      }

      document.body.removeChild(tempDiv);
    } catch (error) {
      console.error('Error downloading resume:', error);
      alert('Please open the resume to download it');
      handleViewResume(resume.id);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredResumes = resumes.filter((resume) => {
    const matchesSearch = searchQuery === '' || 
      (resume.template && resume.template.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (resume.preview && resume.preview.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = filterTemplate === 'all' || resume.template === filterTemplate;
    
    return matchesSearch && matchesFilter;
  });

  const templates = ['all', ...new Set(resumes.map(r => r.template).filter(Boolean))];

  return (
    <div className="resume-history-page">
      <Topbar user={user} onLogout={onLogout} />
      <div className="resume-history-container">
        <Sidebar user={user} />
        
        <div className="resume-history-content">
          {/* Header */}
          <div className="resume-history-header">
            <div className="header-left">
              <FileText size={32} className="header-icon" />
              <div>
                <h1>My Resumes</h1>
                <p>Manage and download your saved resumes</p>
              </div>
            </div>
            <button
              className="btn-create-new"
              onClick={() => navigate('/student/resume/builder')}
            >
              <Plus size={18} />
              Create New Resume
            </button>
          </div>

          {/* Controls */}
          <div className="resume-controls">
            <div className="search-filter-bar">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search resumes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="filter-box">
                <Filter size={18} />
                <select
                  value={filterTemplate}
                  onChange={(e) => setFilterTemplate(e.target.value)}
                >
                  {templates.map(template => (
                    <option key={template} value={template}>
                      {template === 'all' ? 'All Templates' : template}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="view-mode-toggle">
              <button
                className={viewMode === 'grid' ? 'active' : ''}
                onClick={() => setViewMode('grid')}
              >
                <Grid size={18} />
              </button>
              <button
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => setViewMode('list')}
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading resumes...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredResumes.length === 0 && (
            <div className="empty-state">
              <FileText size={64} />
              <h3>No resumes found</h3>
              <p>
                {searchQuery || filterTemplate !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Create your first resume to get started'}
              </p>
              <button
                className="btn-create-first"
                onClick={() => navigate('/student/resume/builder')}
              >
                <Plus size={18} />
                Create Your First Resume
              </button>
            </div>
          )}

          {/* Resume Grid/List */}
          {!loading && filteredResumes.length > 0 && (
            <div className={`resume-${viewMode}`}>
              {filteredResumes.map((resume) => (
                <div key={resume.id} className="resume-card">
                  <div className="resume-card-preview">
                    <FileText size={48} />
                    <div className="resume-card-overlay">
                      <button
                        className="btn-overlay"
                        onClick={() => handleViewResume(resume.id)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                      <button
                        className="btn-overlay"
                        onClick={() => handleDownloadResume(resume)}
                      >
                        <Download size={16} />
                        Download
                      </button>
                    </div>
                  </div>

                  <div className="resume-card-content">
                    <div className="resume-card-header">
                      <h3>Resume #{resume.id}</h3>
                      <span className="template-badge">{resume.template || 'Classic'}</span>
                    </div>

                    <div className="resume-card-meta">
                      <div className="meta-item">
                        <Calendar size={14} />
                        <span>{formatDate(resume.updated_at)}</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={14} />
                        <span>{formatTime(resume.updated_at)}</span>
                      </div>
                    </div>

                    {resume.preview && (
                      <div className="resume-card-preview-text">
                        {resume.preview.substring(0, 100)}...
                      </div>
                    )}

                    <div className="resume-card-actions">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => handleViewResume(resume.id)}
                      >
                        <Eye size={16} />
                        Open
                      </button>
                      <button
                        className="btn-action btn-download"
                        onClick={() => handleDownloadResume(resume)}
                      >
                        <Download size={16} />
                        Download
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDeleteResume(resume.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stats Footer */}
          {!loading && resumes.length > 0 && (
            <div className="resume-stats">
              <p>
                Showing {filteredResumes.length} of {resumes.length} resume
                {resumes.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ResumeHistory;
