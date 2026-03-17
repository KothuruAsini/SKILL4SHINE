import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ResumePreview from './components/ResumePreview';
import SectionForm from './components/SectionForm';
import TemplateSelector from './components/TemplateSelector';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { 
  Sparkles, Download, Check, ArrowLeft, FileText, 
  UserPlus, RotateCw, ZoomOut, ZoomIn, FileDown 
} from 'lucide-react';
import './ResumeBuilder.css';

const INITIAL_RESUME_DATA = {
  personalInfo: {
    fullName: '',
    location: '',
    email: '',
    phone: '',
    website: ''
  },
  summary: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  toolsAndTech: [],
  languages: [],
  certifications: [],
  socialLinks: [],
  achievements: [],
  internships: []
};

const ResumeBuilder = ({ onBack, profileData, user, onLogout }) => {
  const navigate = useNavigate();
  const [view, setView] = useState('BUILDER'); // Start directly in builder view
  const [resumeData, setResumeData] = useState(INITIAL_RESUME_DATA);
  const [template, setTemplate] = useState('Classic');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [importText, setImportText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.9); // Zoom level - start at fit to page
  const [isDownloadingPreview, setIsDownloadingPreview] = useState(false);
  const [draftHistory, setDraftHistory] = useState([]); // Draft history
  const [showDraftHistory, setShowDraftHistory] = useState(false);
  const resumeUserId = profileData?.handle || '';
  const DRAFT_KEY = `resume_draft_${resumeUserId || 'local'}`;

  useEffect(() => {
    if (profileData && profileData.name) {
      setResumeData({
        ...INITIAL_RESUME_DATA,
        personalInfo: {
          fullName: profileData.name || '',
          email: profileData.handle ? profileData.handle.replace('@', '') + '@example.com' : '',
          location: profileData.college ? profileData.college.split(',')[0] : '',
          phone: '+1 (555) 123-4567',
          website: profileData.socialLinks?.website || ''
        },
        summary: profileData.about || '',
        skills: profileData.skills || [],
        experience: profileData.experience || [],
        education: profileData.education.map((edu) => ({
          id: Math.random().toString(36),
          school: edu.school,
          degree: `${edu.degree} in ${edu.field}`,
          location: '',
          graduationDate: edu.endDate,
          gpa: edu.grade
        })) || [],
        achievements: profileData.achievements || [],
        certifications: profileData.certificates.map((cert) => ({
          id: Math.random().toString(36),
          name: cert.title,
          issuer: cert.issuer,
          date: ''
        })) || []
      });
    }
  }, [profileData]);

  // Load draft on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      const savedHistory = localStorage.getItem(`${DRAFT_KEY}_history`);
      
      if (savedDraft) {
        const draft = JSON.parse(savedDraft);
        setResumeData(draft.resumeData);
        setTemplate(draft.template);
      }
      if (savedHistory) {
        setDraftHistory(JSON.parse(savedHistory));
      }
    } catch (error) {
      console.error('Failed to load draft:', error);
    }
  }, []);

  useEffect(() => {
    if (!resumeUserId) return;
    loadResumeData();
  }, [resumeUserId]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadResumeData = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/resume/${encodeURIComponent(resumeUserId)}/`, {
        headers: {
          ...getAuthHeaders()
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.resume_data) {
          setResumeData(JSON.parse(data.resume_data));
        }
        if (data.template) {
          setTemplate(data.template);
        }
      }
    } catch (error) {
      console.error('Failed to load resume:', error);
    }
  };

  const saveDraft = () => {
    try {
      const draftData = {
        resumeData,
        template,
        timestamp: new Date().toISOString(),
        name: resumeData.personalInfo.fullName || 'Untitled Resume'
      };

      // Save to localStorage
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));

      // Add to draft history
      const newHistory = [
        draftData,
        ...draftHistory.filter((_, i) => i < 9) // keep last 10 drafts
      ];
      setDraftHistory(newHistory);
      localStorage.setItem(`${DRAFT_KEY}_history`, JSON.stringify(newHistory));

      return true;
    } catch (error) {
      console.error('Failed to save draft:', error);
      return false;
    }
  };

  const saveResumeData = async () => {
    setIsSaving(true);
    try {
      // Always save to draft first
      const draftSaved = saveDraft();

      if (draftSaved) {
        alert('✓ Resume saved to draft!');
      }

      // Optionally save to backend
      if (user?.id) {
        try {
          const response = await fetch(`http://localhost:8000/api/resume/save/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              user_id: user.id,
              resume_data: JSON.stringify(resumeData),
              template: template
            })
          });
          if (response.ok) {
            console.log('Resume also synced to server');
          }
        } catch (error) {
          console.error('Backend sync failed (draft still saved):', error);
        }
      }
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Failed to save resume.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEnhance = async (section, content, id) => {
    if (!content.trim()) return;
    setIsEnhancing(true);
    
    try {
      const response = await fetch('http://localhost:8000/api/resume/enhance/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ section, content })
      });
      
      if (response.ok) {
        const data = await response.json();
        const enhanced = data.enhanced_content;
        
        if (section === 'Professional Summary') {
          setResumeData(prev => ({ ...prev, summary: enhanced }));
        } else if (section === 'Work Experience Description' && id) {
          setResumeData(prev => ({
            ...prev,
            experience: prev.experience.map(exp => 
              exp.id === id ? { ...exp, description: enhanced } : exp
            )
          }));
        }
      }
    } catch (err) {
      console.error('Enhancement failed:', err);
      alert('AI enhancement failed. Please try again.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleParse = async () => {
    if (!importText.trim()) return;
    setIsParsing(true);
    
    try {
      const response = await fetch('http://localhost:8000/api/resume/parse/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ text: importText })
      });
      
      if (response.ok) {
        const data = await response.json();
        setResumeData(data.parsed_data);
        setImportText('');
        setView('BUILDER');
        alert('✓ Resume imported and analyzed successfully!');
      } else {
        alert('Failed to parse resume. Please check the format.');
      }
    } catch (err) {
      console.error('Parsing failed:', err);
      alert('Failed to parse resume. Please try again.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setImportText(text);
    } catch (error) {
      alert('Failed to read file. Please try again.');
    }
  };

  const handleRender = () => {
    setIsRendering(true);
    setTimeout(() => setIsRendering(false), 500);
  };

  const handleDownloadPreview = async () => {
    setIsDownloadingPreview(true);
    try {
      const element = document.querySelector('.preview-content > div');
      if (!element) {
        alert('Preview not found. Please try again.');
        return;
      }

      // Use html2pdf to convert preview to PDF
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      document.head.appendChild(script);

      script.onload = () => {
        const opt = {
          margin: [10, 10, 10, 10],
          filename: `${resumeData.personalInfo.fullName || 'Resume'}_Preview.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        window.html2pdf().set(opt).from(element).save();
        setIsDownloadingPreview(false);
      };
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download preview. Please try again.');
      setIsDownloadingPreview(false);
    }
  };

  const handleZoomIn = () => {
    setPreviewScale(prev => Math.min(prev + 0.1, 1.5));
  };

  const handleZoomOut = () => {
    setPreviewScale(prev => Math.max(prev - 0.1, 0.5));
  };

  const handleFitToPage = () => {
    // Calculate optimal zoom to fit page in viewport
    const container = document.querySelector('.resume-preview-panel');
    const preview = document.querySelector('.preview-content');
    
    if (!container || !preview) {
      setPreviewScale(0.85); // Default fit scale
      return;
    }

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    // Account for padding and controls
    const availableWidth = containerWidth - 40; // padding
    const availableHeight = containerHeight - 100; // controls + padding
    
    // A4 dimensions in pixels (at 96dpi)
    const pageWidth = 794;
    const pageHeight = 1123;
    
    // Calculate zoom to fit both width and height
    const scaleForWidth = availableWidth / pageWidth;
    const scaleForHeight = availableHeight / pageHeight;
    
    // Use the smaller scale to ensure it fits both dimensions
    const optimalScale = Math.min(scaleForWidth, scaleForHeight, 1.2);
    
    setPreviewScale(Math.max(optimalScale, 0.5));
  };

  // Auto-calculate fit on mount and window resize
  useEffect(() => {
    handleFitToPage();
    window.addEventListener('resize', handleFitToPage);
    return () => window.removeEventListener('resize', handleFitToPage);
  }, []);

  const handleBackToProfile = () => {
    onBack();
  };

  const handleRestoreDraft = (draft) => {
    setResumeData(draft.resumeData);
    setTemplate(draft.template);
    setView('BUILDER');
  };

  const handleDeleteDraft = (index) => {
    const updatedHistory = draftHistory.filter((_, i) => i !== index);
    setDraftHistory(updatedHistory);
    localStorage.setItem(`${DRAFT_KEY}_history`, JSON.stringify(updatedHistory));
  };

  const handleClearAllDrafts = () => {
    if (window.confirm('Delete all draft history? This cannot be undone.')) {
      setDraftHistory([]);
      localStorage.removeItem(`${DRAFT_KEY}_history`);
    }
  };

  const handleResetResume = () => {
    if (!window.confirm('Reset all resume fields to blank? This will clear current changes.')) {
      return;
    }

    setResumeData(INITIAL_RESUME_DATA);
    setTemplate('Classic');
    setImportText('');
    localStorage.removeItem(DRAFT_KEY);
  };

  const handleEnhanceResume = async () => {
    if (!importText.trim()) {
      alert('Please paste or upload a resume first.');
      return;
    }

    setIsParsing(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/chatbot/enhance-resume/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ resumeText: importText })
      });

      if (response.ok) {
        const data = await response.json();
        setImportText(data.enhancedResume || data.enhanced_resume || importText);
        alert('✓ Resume enhanced with AI suggestions!');
      } else {
        alert('Could not enhance resume. Please try again.');
      }
    } catch (error) {
      console.error('Enhancement failed:', error);
      alert('Failed to enhance resume. Please check your connection.');
    } finally {
      setIsParsing(false);
    }
  };

  // Conditionally render view
  if (view === 'SELECTION') {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar user={user} onLogout={onLogout} />
          <div className="dashboard-body resume-builder-container">
            <div className="selection-view">
              <div className="selection-header-bar">
                <button onClick={() => setView('BUILDER')} className="nav-btn back">
                  <ArrowLeft size={16} /> Back to Builder
                </button>
              </div>

              <div className="selection-content">
                {/* Import Resume Section */}
                <div className="import-section">
                  <h2>Import Resume</h2>
                  <div className="import-input-area">
                    <textarea
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Paste your resume text here or upload a file..."
                      className="import-textarea"
                    />
                    <div className="import-actions">
                      <label className="upload-label">
                        <input
                          type="file"
                          accept=".txt,.pdf,.docx"
                          onChange={handleImportFile}
                          style={{ display: 'none' }}
                        />
                        <span className="upload-btn">📎 Upload File</span>
                      </label>
                      <button
                        onClick={handleParse}
                        disabled={isParsing || !importText.trim()}
                        className="parse-btn"
                      >
                        {isParsing ? 'Analyzing...' : '✓ Analyze & Fill'}
                      </button>
                    </div>

                    {/* Enhance Resume Section */}
                    <div className="enhance-section">
                      <h3>
                        <Sparkles size={16} /> Enhance with AI
                      </h3>
                      <p>Let our AI improve your resume with professional suggestions and better wording.</p>
                      <button
                        onClick={handleEnhanceResume}
                        disabled={isParsing || !importText.trim()}
                        className="nav-btn enhance enhance-btn"
                      >
                        <Sparkles size={14} />
                        {isParsing ? 'Enhancing...' : 'Enhance Resume'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Draft History Section */}
                <div className="draft-history-section">
                  <div className="draft-header">
                    <h2>Recent Drafts ({draftHistory.length})</h2>
                    {draftHistory.length > 0 && (
                      <button onClick={handleClearAllDrafts} className="clear-all-btn">
                        Clear All
                      </button>
                    )}
                  </div>

                  {draftHistory.length === 0 ? (
                    <p className="no-drafts">No saved drafts yet. Save your first resume-builder draft!</p>
                  ) : (
                    <div className="draft-list">
                      {draftHistory.map((draft, index) => (
                        <div key={index} className="draft-item">
                          <div className="draft-info">
                            <h4>{draft.resumeData.personalInfo.fullName || 'Untitled Resume'}</h4>
                            <p className="draft-template">Template: {draft.template}</p>
                            <p className="draft-time">
                              {new Date(draft.timestamp).toLocaleDateString()} 
                              {' at '} 
                              {new Date(draft.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                          <div className="draft-actions">
                            <button 
                              onClick={() => handleRestoreDraft(draft)}
                              className="restore-btn"
                            >
                              Restore
                            </button>
                            <button 
                              onClick={() => handleDeleteDraft(index)}
                              className="delete-btn"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar user={user} onLogout={onLogout} />
        <div className="dashboard-body resume-builder-container">
          {/* Top Navigation Bar */}
          <nav className="resume-nav no-print">
            <div className="nav-left">
              <button onClick={() => navigate('/student/resume')} className="nav-btn back">
                <ArrowLeft size={16} /> Back to Resume
              </button>
              <div className="nav-divider"></div>
              <div className="resume-title">
                <FileText size={16} />
                <span>{resumeData.personalInfo.fullName || 'Untitled Resume'}</span>
              </div>
            </div>

            <div className="nav-center">
              <Check size={16} className="check-icon" />
              <span>Real-time Sync</span>
            </div>

            <div className="nav-right">
              <button onClick={() => setView('SELECTION')} className="nav-btn">
                <UserPlus size={14} /> Import
              </button>
              <button
                onClick={() => handleEnhance('Professional Summary', resumeData.summary)}
                className="nav-btn enhance"
                disabled={isEnhancing}
              >
                <Sparkles size={14} /> Enhance AI
              </button>
              <button onClick={handleRender} className="nav-btn">
                <RotateCw size={14} className={isRendering ? 'spin' : ''} /> Render
              </button>
              <button onClick={handleResetResume} className="nav-btn reset">
                Reset
              </button>
              <button
                onClick={saveResumeData}
                className="nav-btn save"
                disabled={isSaving}
              >
                <Check size={14} /> {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </nav>

          {/* Main Content Area */}
          <main className="resume-main">
            {/* Left Section Form */}
            <div className="resume-form-panel no-print">
              <SectionForm
                data={resumeData}
                onChange={setResumeData}
                onEnhance={handleEnhance}
                isEnhancing={isEnhancing}
              />
            </div>

            {/* Center Live Preview */}
            <div className="resume-preview-panel">
              <div className="preview-controls">
                <div className="live-indicator">
                  <div className="pulse-dot"></div>
                  Live Preview
                </div>
                <div className="zoom-controls">
                  <button 
                    onClick={handleZoomOut}
                    title="Minimize (Zoom Out)"
                    className="zoom-btn"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <button 
                    onClick={handleFitToPage}
                    className="zoom-btn fit-btn"
                    title="Fit to Page"
                  >
                    Fit
                  </button>
                  <button 
                    onClick={handleZoomIn}
                    title="Maximize (Zoom In)"
                    className="zoom-btn"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <div className="zoom-divider"></div>
                  <span className="zoom-level">{Math.round(previewScale * 100)}%</span>
                  <div className="zoom-divider"></div>
                  <button 
                    onClick={handleDownloadPreview}
                    disabled={isDownloadingPreview}
                    title="Download Preview as PDF"
                    className="zoom-btn download-btn"
                  >
                    <FileDown size={16} />
                    <span className="download-label">PDF</span>
                  </button>
                </div>
              </div>

              <div 
                className={`preview-content ${isRendering ? 'rendering' : ''}`}
                style={{ transform: `scale(${previewScale})`, transformOrigin: 'top center' }}
              >
                <ResumePreview data={resumeData} template={template} />
                {isRendering && (
                  <div className="render-overlay">
                    <RotateCw size={48} className="spin" />
                  </div>
                )}
              </div>
            </div>

            {/* Right Design Panel */}
            <div className="resume-template-panel no-print">
              <TemplateSelector currentTemplate={template} onSelect={setTemplate} />
            </div>
          </main>

          {/* AI Enhancing Overlay */}
          {isEnhancing && (
            <div className="ai-overlay">
              <div className="ai-overlay-content">
                <div className="ai-icon">
                  <Sparkles size={40} className="pulse" />
                  <div className="ai-glow"></div>
                </div>
                <div className="ai-text">Elite AI is refining...</div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResumeBuilder;
