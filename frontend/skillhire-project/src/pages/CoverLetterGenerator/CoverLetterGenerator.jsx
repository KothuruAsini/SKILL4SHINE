import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./CoverLetterGenerator.css";
import { 
  ArrowLeft, Download, Plus, Trash2, 
  Save, History, Eye, Check, X, FileText, Clock, Briefcase,
  Sparkles, RotateCw, UserPlus, ZoomOut, ZoomIn, FileDown,
  Palette, Settings, AlertCircle, Layout
} from "lucide-react";

const API_BASE = "http://localhost:8000";

const COVER_LETTER_TEMPLATES = [
  {
    id: 'Professional',
    initial: 'P',
    name: 'Professional',
    description: 'Clean, formal design suitable for corporate positions'
  },
  {
    id: 'Creative',
    initial: 'C',
    name: 'Creative',
    description: 'Modern design with accent colors for creative roles'
  },
  {
    id: 'Technical',
    initial: 'T',
    name: 'Technical',
    description: 'Technical-focused format with emphasis on skills'
  },
  {
    id: 'Formal',
    initial: 'F',
    name: 'Formal',
    description: 'Traditional formal letter format'
  },
  {
    id: 'Academic',
    initial: 'A',
    name: 'Academic',
    description: 'Academic and research-focused format'
  }
];

const DEFAULT_COVER_LETTER = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    portfolio: ""
  },
  jobInfo: {
    position: "",
    company: "",
    companyAddress: "",
    hiringManager: "",
    howDidYouFind: ""
  },
  content: {
    introduction: "",
    body: "",
    skills: [],
    achievements: [],
    closing: ""
  }
};

const SECTIONS = [
  { id: "personal", name: "Personal Info", icon: FileText },
  { id: "job", name: "Job Info", icon: Briefcase },
  { id: "content", name: "Content", icon: FileText }
];

const CoverLetterGenerator = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const username = user?.name || user?.username || "Student";

  // Form Data and UI States
  const [formData, setFormData] = useState({
    ...DEFAULT_COVER_LETTER,
    personalInfo: {
      ...DEFAULT_COVER_LETTER.personalInfo,
      fullName: user?.username || "",
      email: user?.email || ""
    }
  });

  const [activeSection, setActiveSection] = useState("personal");
  const [newSkill, setNewSkill] = useState("");
  const [newAchievement, setNewAchievement] = useState("");
  const [message, setMessage] = useState(null);
  const [draftHistory, setDraftHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [currentDraftId, setCurrentDraftId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Template & Enhancement Features
  const [template, setTemplate] = useState('Professional');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.85);
  const [activeTemplateTab, setActiveTemplateTab] = useState('Templates');
  const [isDownloadingPreview, setIsDownloadingPreview] = useState(false);

  const getUserId = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;
    try {
      const parsed = JSON.parse(storedUser);
      return parsed.id || parsed.user_id || null;
    } catch (error) {
      return null;
    }
  };

  // Load draft history
  useEffect(() => {
    loadDraftHistory();
  }, []);

  // HTML2PDF script
  useEffect(() => {
    const html2pdfScript = document.createElement("script");
    html2pdfScript.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    html2pdfScript.async = true;
    document.body.appendChild(html2pdfScript);
    return () => {
      if (document.body.contains(html2pdfScript)) {
        document.body.removeChild(html2pdfScript);
      }
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 's') {
          e.preventDefault();
          handleSaveDraft();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [formData]);

  // Fit to page on mount and resize
  useEffect(() => {
    handleFitToPage();
    window.addEventListener('resize', handleFitToPage);
    return () => window.removeEventListener('resize', handleFitToPage);
  }, []);

  // Draft Management
  const loadDraftHistory = async () => {
    const userId = getUserId();
    if (!userId) {
      const localDrafts = JSON.parse(localStorage.getItem("coverLetterDrafts") || "[]");
      setDraftHistory(localDrafts);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/cover-letter-draft/list/?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setDraftHistory(data.drafts || []);
      }
    } catch (error) {
      console.error("Error loading draft history:", error);
      const localDrafts = JSON.parse(localStorage.getItem("coverLetterDrafts") || "[]");
      setDraftHistory(localDrafts);
    }
  };

  const handleSaveDraft = async () => {
    const userId = getUserId();
    setIsSaving(true);

    try {
      const draftTitle = prompt("Enter cover letter draft name:", "My Cover Letter Draft");
      if (!draftTitle) {
        setIsSaving(false);
        return;
      }

      if (!userId) {
        const localDraft = {
          id: Date.now(),
          title: draftTitle,
          coverLetterData: formData,
          template: template,
          updated_at: new Date().toISOString()
        };

        const existingDrafts = JSON.parse(localStorage.getItem("coverLetterDrafts") || "[]");
        existingDrafts.unshift(localDraft);
        localStorage.setItem("coverLetterDrafts", JSON.stringify(existingDrafts));

        setCurrentDraftId(localDraft.id);
        setMessage({ type: "success", text: "✓ Draft saved locally! Login to save permanently." });
        setDraftHistory(existingDrafts);
        setTimeout(() => setMessage(""), 3000);
        return;
      }

      const payload = {
        user_id: userId,
        title: draftTitle,
        coverLetterData: formData,
        template: template,
        draft_id: currentDraftId
      };

      const response = await fetch(`${API_BASE}/api/cover-letter-draft/save/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentDraftId(data.draft.id);
        setMessage({ type: "success", text: "✓ Draft saved successfully!" });
        await loadDraftHistory();
      } else {
        setMessage({ type: "error", text: "Failed to save draft" });
      }
    } catch (error) {
      console.error("Error saving draft:", error);
      setMessage({ type: "error", text: "Error saving draft" });
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleLoadDraft = async (draftId) => {
    const userId = getUserId();

    if (!userId) {
      const localDrafts = JSON.parse(localStorage.getItem("coverLetterDrafts") || "[]");
      const draft = localDrafts.find(d => d.id === draftId);

      if (draft) {
        setFormData(draft.coverLetterData);
        setTemplate(draft.template || 'Professional');
        setCurrentDraftId(draftId);
        setShowHistory(false);
        setMessage({ type: "success", text: "✓ Draft loaded successfully!" });
        setTimeout(() => setMessage(""), 3000);
      }
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/cover-letter-draft/${draftId}/?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setFormData(data.draft.coverLetterData);
        setTemplate(data.draft.template || 'Professional');
        setCurrentDraftId(draftId);
        setShowHistory(false);
        setMessage({ type: "success", text: "✓ Draft loaded successfully!" });
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error loading draft:", error);
      setMessage({ type: "error", text: "Error loading draft" });
    }
  };

  const handleDeleteDraft = async (draftId) => {
    const userId = getUserId();

    if (!userId) {
      const existingDrafts = JSON.parse(localStorage.getItem("coverLetterDrafts") || "[]");
      const updated = existingDrafts.filter(d => d.id !== draftId);
      localStorage.setItem("coverLetterDrafts", JSON.stringify(updated));
      setDraftHistory(updated);
      setMessage({ type: "success", text: "Draft deleted" });
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/cover-letter-draft/${draftId}/?user_id=${userId}`, {
        method: "DELETE"
      });

      if (response.ok) {
        await loadDraftHistory();
        setMessage({ type: "success", text: "Draft deleted" });
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error deleting draft:", error);
    }
  };

  // Form handlers
  const handleInputChange = (section, field, value) => {
    setFormData(prev => {
      if (typeof prev[section] === "object" && !Array.isArray(prev[section])) {
        return { ...prev, [section]: { ...prev[section], [field]: value } };
      }
      return prev;
    });
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      setFormData(prev => ({
        ...prev,
        content: {
          ...prev.content,
          skills: [...prev.content.skills, newSkill.trim()]
        }
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        skills: prev.content.skills.filter((_, i) => i !== index)
      }
    }));
  };

  const addAchievement = () => {
    if (newAchievement.trim()) {
      setFormData(prev => ({
        ...prev,
        content: {
          ...prev.content,
          achievements: [...prev.content.achievements, newAchievement.trim()]
        }
      }));
      setNewAchievement("");
    }
  };

  const removeAchievement = (index) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        achievements: prev.content.achievements.filter((_, i) => i !== index)
      }
    }));
  };

  // AI Enhancement
  const handleEnhanceCoverLetter = async () => {
    if (!formData.content.introduction && !formData.content.body && !formData.content.closing) {
      setMessage({ type: "info", text: "Add some content first to enhance" });
      return;
    }
    
    setIsEnhancing(true);
    try {
      const response = await fetch(`${API_BASE}/api/cover-letter/enhance/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          introduction: formData.content.introduction,
          body: formData.content.body,
          closing: formData.content.closing,
          position: formData.jobInfo.position,
          company: formData.jobInfo.company
        })
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          content: {
            ...prev.content,
            introduction: data.enhanced_introduction || formData.content.introduction,
            body: data.enhanced_body || formData.content.body,
            closing: data.enhanced_closing || formData.content.closing
          }
        }));
        setMessage({ type: "success", text: "✓ Cover letter enhanced with AI!" });
      } else {
        // Fallback enhancement without backend
        setMessage({ type: "info", text: "Enhancement service unavailable, but you can continue editing." });
      }
    } catch (error) {
      console.error("Error enhancing cover letter:", error);
      setMessage({ type: "info", text: "AI service not available, continue editing manually." });
    } finally {
      setIsEnhancing(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleRender = () => {
    setIsRendering(true);
    setTimeout(() => setIsRendering(false), 500);
  };

  // Zoom functions
  const handleZoomIn = () => {
    setPreviewScale(prev => Math.min(prev + 0.1, 1.5));
  };

  const handleZoomOut = () => {
    setPreviewScale(prev => Math.max(prev - 0.1, 0.5));
  };

  const handleFitToPage = () => {
    const container = document.querySelector('.cover-letter-preview-panel');
    if (container) {
      const availableHeight = container.clientHeight - 100;
      const pageHeight = 1123;
      const optimalScale = availableHeight / pageHeight;
      setPreviewScale(Math.max(Math.min(optimalScale, 1.2), 0.5));
    } else {
      setPreviewScale(0.85);
    }
  };

  const handleDownloadPreview = async () => {
    setIsDownloadingPreview(true);
    try {
      // Ensure html2pdf library is loaded
      if (!window.html2pdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.async = true;
        document.head.appendChild(script);
        
        script.onload = () => {
          downloadCoverLetterPDF();
        };
      } else {
        downloadCoverLetterPDF();
      }
    } catch (error) {
      console.error('Download failed:', error);
      setMessage({ type: "error", text: "Failed to download PDF. Please try again." });
      setIsDownloadingPreview(false);
    }
  };

  const downloadCoverLetterPDF = () => {
    const { personalInfo, jobInfo, content } = formData;
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    // Create HTML content with inline styles - all fields visible
    const htmlContent = `
      <div style="font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.7; color: #1a1a1a; padding: 35px 40px;">
        
        <!-- PERSONAL INFO SECTION -->
        <div style="margin-bottom: 16pt;">
          <div style="line-height: 1.6;">
            <div style="font-size: 14pt; font-weight: bold; color: #1e293b; margin-bottom: 6pt;">${personalInfo.fullName || "Your Name"}</div>
            ${personalInfo.address ? `<div style="font-size: 10pt; color: #333; margin-bottom: 3pt;">${personalInfo.address}</div>` : ""}
            <div style="font-size: 10pt; color: #333; margin-bottom: 3pt;">${personalInfo.email || "email@example.com"}${personalInfo.phone ? " | " + personalInfo.phone : ""}</div>
            ${personalInfo.linkedin ? `<div style="font-size: 10pt; color: #333; margin-bottom: 3pt;"><strong>LinkedIn:</strong> ${personalInfo.linkedin}</div>` : ""}
            ${personalInfo.portfolio ? `<div style="font-size: 10pt; color: #333; margin-bottom: 3pt;"><strong>Portfolio:</strong> ${personalInfo.portfolio}</div>` : ""}
          </div>
        </div>

        <!-- DATE -->
        <div style="text-align: right; font-size: 10pt; color: #666; margin-bottom: 20pt; margin-top: 12pt;">${today}</div>

        <!-- JOB INFO SECTION - RECIPIENT -->
        <div style="margin-bottom: 18pt; font-size: 10pt; line-height: 1.7; color: #1a1a1a;">
          <div style="font-weight: bold; margin-bottom: 3pt;">${jobInfo.hiringManager || "Hiring Manager"}</div>
          <div style="margin-bottom: 3pt;">${jobInfo.company || "Company Name"}</div>
          ${jobInfo.position ? `<div style="margin-bottom: 3pt;"><strong>Position:</strong> ${jobInfo.position}</div>` : ""}
          ${jobInfo.companyAddress ? `<div style="margin-bottom: 3pt;">${jobInfo.companyAddress}</div>` : ""}
        </div>

        <!-- SALUTATION -->
        <div style="font-size: 11pt; margin-bottom: 14pt; color: #1a1a1a;">
          Dear ${jobInfo.hiringManager || "Hiring Manager"},
        </div>

        <!-- CONTENT SECTION -->
        <div style="font-size: 11pt; line-height: 1.7; color: #1a1a1a;">
          
          ${content.introduction ? `<p style="margin-bottom: 12pt; text-align: justify;">${content.introduction}</p>` : ""}

          ${content.body ? `<p style="margin-bottom: 12pt; text-align: justify;">${content.body}</p>` : ""}

          ${content.skills.length > 0 ? `
            <p style="font-weight: bold; color: #3b82f6; font-size: 11pt; margin-top: 12pt; margin-bottom: 8pt; border-bottom: 2px solid #3b82f6; padding-bottom: 4pt;">Key Skills</p>
            <ul style="margin-left: 20pt; margin-top: 6pt; margin-bottom: 12pt; padding-left: 0;">
              ${content.skills.map(skill => `<li style="margin-bottom: 5pt; line-height: 1.6;">${skill}</li>`).join("")}
            </ul>
          ` : ""}

          ${content.achievements.length > 0 ? `
            <p style="font-weight: bold; color: #3b82f6; font-size: 11pt; margin-top: 12pt; margin-bottom: 8pt; border-bottom: 2px solid #3b82f6; padding-bottom: 4pt;">Notable Achievements</p>
            <ul style="margin-left: 20pt; margin-top: 6pt; margin-bottom: 12pt; padding-left: 0;">
              ${content.achievements.map(achievement => `<li style="margin-bottom: 5pt; line-height: 1.6;">${achievement}</li>`).join("")}
            </ul>
          ` : ""}

          ${content.closing ? `<p style="margin-bottom: 12pt; margin-top: 12pt; text-align: justify;">${content.closing}</p>` : ""}
        </div>

        <!-- CLOSING SECTION -->
        <div style="margin-top: 24pt; font-size: 11pt;">
          <p style="margin-bottom: 8pt;">Sincerely,</p>
          <div style="margin-top: 36pt;">
            <p style="font-weight: bold; margin: 0; color: #1e293b;">${personalInfo.fullName || "Your Name"}</p>
          </div>
        </div>
        
      </div>
    `;

    const element = document.createElement('div');
    element.innerHTML = htmlContent;

    const opt = {
      margin: [8, 8, 8, 8],
      filename: `${personalInfo.fullName || 'CoverLetter'}_${jobInfo.company || 'Application'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 3, useCORS: true, logging: false, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    window.html2pdf().set(opt).from(element).save().then(() => {
      setIsDownloadingPreview(false);
      setMessage({ type: "success", text: "✓ PDF downloaded successfully!" });
      setTimeout(() => setMessage(""), 3000);
    }).catch(err => {
      console.error('PDF generation error:', err);
      setIsDownloadingPreview(false);
      setMessage({ type: "error", text: "Failed to generate PDF. Please try again." });
      setTimeout(() => setMessage(""), 3000);
    });
  };

  // Render sections
  const renderPersonalInfo = () => (
    <div>
      <h3>Personal Information</h3>
      <div className="form-group">
        <label>Full Name</label>
        <input
          type="text"
          value={formData.personalInfo.fullName}
          onChange={(e) => handleInputChange("personalInfo", "fullName", e.target.value)}
          placeholder="John Doe"
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={formData.personalInfo.email}
            onChange={(e) => handleInputChange("personalInfo", "email", e.target.value)}
            placeholder="john@email.com"
          />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input
            type="tel"
            value={formData.personalInfo.phone}
            onChange={(e) => handleInputChange("personalInfo", "phone", e.target.value)}
            placeholder="+1 555 123 4567"
          />
        </div>
      </div>
      <div className="form-group">
        <label>Address</label>
        <input
          type="text"
          value={formData.personalInfo.address}
          onChange={(e) => handleInputChange("personalInfo", "address", e.target.value)}
          placeholder="123 Main St, City, State, ZIP"
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>LinkedIn</label>
          <input
            type="url"
            value={formData.personalInfo.linkedin}
            onChange={(e) => handleInputChange("personalInfo", "linkedin", e.target.value)}
            placeholder="https://linkedin.com/in/johndoe"
          />
        </div>
        <div className="form-group">
          <label>Portfolio</label>
          <input
            type="url"
            value={formData.personalInfo.portfolio}
            onChange={(e) => handleInputChange("personalInfo", "portfolio", e.target.value)}
            placeholder="https://johndoe.com"
          />
        </div>
      </div>
    </div>
  );

  const renderJobInfo = () => (
    <div>
      <h3>Job Information</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Position Title</label>
          <input
            type="text"
            value={formData.jobInfo.position}
            onChange={(e) => handleInputChange("jobInfo", "position", e.target.value)}
            placeholder="Software Engineer"
          />
        </div>
        <div className="form-group">
          <label>Company Name</label>
          <input
            type="text"
            value={formData.jobInfo.company}
            onChange={(e) => handleInputChange("jobInfo", "company", e.target.value)}
            placeholder="Tech Company Inc."
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Hiring Manager</label>
          <input
            type="text"
            value={formData.jobInfo.hiringManager}
            onChange={(e) => handleInputChange("jobInfo", "hiringManager", e.target.value)}
            placeholder="John Smith"
          />
        </div>
        <div className="form-group">
          <label>How Did You Find?</label>
          <input
            type="text"
            value={formData.jobInfo.howDidYouFind}
            onChange={(e) => handleInputChange("jobInfo", "howDidYouFind", e.target.value)}
            placeholder="LinkedIn, Company website, Referral"
          />
        </div>
      </div>
      <div className="form-group">
        <label>Company Address</label>
        <input
          type="text"
          value={formData.jobInfo.companyAddress}
          onChange={(e) => handleInputChange("jobInfo", "companyAddress", e.target.value)}
          placeholder="123 Business Ave, City, State, ZIP"
        />
      </div>
    </div>
  );

  const renderContent = () => (
    <div>
      <h3>Cover Letter Content</h3>
      <div className="form-group">
        <label>Introduction Paragraph</label>
        <textarea
          value={formData.content.introduction}
          onChange={(e) => handleInputChange("content", "introduction", e.target.value)}
          placeholder="Introduce yourself and explain how you found the position..."
          rows="4"
        />
      </div>
      <div className="form-group">
        <label>Main Body</label>
        <textarea
          value={formData.content.body}
          onChange={(e) => handleInputChange("content", "body", e.target.value)}
          placeholder="Explain why you're interested in the company and position..."
          rows="6"
        />
      </div>
      <div className="form-group">
        <label>Closing Paragraph</label>
        <textarea
          value={formData.content.closing}
          onChange={(e) => handleInputChange("content", "closing", e.target.value)}
          placeholder="Express enthusiasm for the opportunity and mention next steps..."
          rows="3"
        />
      </div>

      {/* Skills Section */}
      <div className="skills-section">
        <h4>Key Skills to Highlight</h4>
        <label style={{fontSize: '12px', color: '#666', marginBottom: '4px', display: 'block'}}>e.g. React, Node.js, Agile Development, Python, AWS</label>
        <div className="form-group" style={{marginBottom: '0'}}>
          <textarea
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Enter your skills here..."
            rows="4"
          />
          <button className="add-btn" onClick={addSkill} style={{marginTop: '8px', width: '100%'}}>
            <Plus size={16} /> Add Skill
          </button>
        </div>
        
        {formData.content.skills.length > 0 && (
          <div className="skills-list" style={{marginTop: '12px'}}>
            {formData.content.skills.map((skill, index) => (
              <span key={index} className="skill-badge">
                {skill}
                <button onClick={() => removeSkill(index)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Achievements Section */}
      <div className="achievements-section">
        <h4>Key Achievements to Mention</h4>
        <label style={{fontSize: '12px', color: '#666', marginBottom: '4px', display: 'block'}}>e.g. Increased application performance by 40%, Led team of 5 developers, Reduced deployment time by 60%</label>
        <div className="form-group" style={{marginBottom: '0'}}>
          <textarea
            value={newAchievement}
            onChange={(e) => setNewAchievement(e.target.value)}
            placeholder="Enter your achievement here..."
            rows="6"
          />
          <button className="add-btn" onClick={addAchievement} style={{marginTop: '8px', width: '100%'}}>
            <Plus size={16} /> Add Achievement
          </button>
        </div>
        
        {formData.content.achievements.length > 0 && (
          <div className="achievements-list" style={{marginTop: '12px'}}>
            {formData.content.achievements.map((achievement, index) => (
              <div key={index} className="achievement-item">
                <span>{achievement}</span>
                <button onClick={() => removeAchievement(index)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case "personal":
        return renderPersonalInfo();
      case "job":
        return renderJobInfo();
      case "content":
        return renderContent();
      default:
        return renderPersonalInfo();
    }
  };

  // Preview HTML generator
  const generatePreviewHTML = () => {
    const { personalInfo, jobInfo, content } = formData;
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    const getTemplateStyles = () => {
      const styles = {
        Professional: {
          headerBg: '#1e293b',
          accentColor: '#3b82f6',
          fontFamily: "'Times New Roman', serif"
        },
        Creative: {
          headerBg: '#7c3aed',
          accentColor: '#ec4899',
          fontFamily: "'Arial', sans-serif"
        },
        Technical: {
          headerBg: '#0f766e',
          accentColor: '#14b8a6',
          fontFamily: "'Courier New', monospace"
        },
        Formal: {
          headerBg: '#1f2937',
          accentColor: '#111827',
          fontFamily: "'Georgia', serif"
        },
        Academic: {
          headerBg: '#064e3b',
          accentColor: '#059669',
          fontFamily: "'Times New Roman', serif"
        }
      };
      return styles[template] || styles.Professional;
    };

    const styles = getTemplateStyles();

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cover Letter - ${personalInfo.fullName}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          @page {
            size: A4;
            margin: 0;
          }
          
          html, body {
            width: 210mm;
            height: 297mm;
            margin: 0;
            padding: 0;
            background: white;
          }
          
          body {
            font-family: ${styles.fontFamily};
            font-size: 11pt;
            line-height: 1.65;
            color: #1a1a1a;
            padding: 19mm 25mm;
            box-sizing: border-box;
          }
          
          .header {
            margin-bottom: 20pt;
          }
          
          .sender-info {
            margin-bottom: 14pt;
            line-height: 1.5;
          }
          
          .sender-info strong {
            font-size: 13pt;
            font-weight: bold;
            color: ${styles.headerBg};
            display: block;
            margin-bottom: 6pt;
          }
          
          .sender-info div {
            font-size: 10pt;
            color: #333;
            margin-bottom: 3pt;
          }
          
          .date {
            text-align: right;
            font-size: 10pt;
            color: #666;
            margin-bottom: 18pt;
            margin-top: 12pt;
          }
          
          .recipient-info {
            margin-bottom: 18pt;
            font-size: 10pt;
            line-height: 1.6;
            color: #1a1a1a;
          }
          
          .recipient-info div {
            margin-bottom: 3pt;
          }
          
          .salutation {
            font-size: 11pt;
            font-weight: normal;
            margin-bottom: 14pt;
            color: #1a1a1a;
          }
          
          .body {
            font-size: 11pt;
            line-height: 1.7;
            color: #1a1a1a;
          }
          
          .body p {
            margin-bottom: 12pt;
            text-align: justify;
          }
          
          .body ul {
            margin-left: 20pt;
            margin-top: 8pt;
            margin-bottom: 12pt;
            padding-left: 0;
          }
          
          .body li {
            margin-bottom: 6pt;
            line-height: 1.6;
          }
          
          .section-title {
            font-weight: bold;
            color: ${styles.accentColor};
            font-size: 11pt;
            margin-top: 12pt;
            margin-bottom: 10pt;
            border-bottom: 2px solid ${styles.accentColor};
            padding-bottom: 4pt;
          }
          
          .closing {
            margin-top: 20pt;
            font-size: 11pt;
          }
          
          .closing p {
            margin-bottom: 10pt;
          }
          
          .signature {
            margin-top: 36pt;
          }
          
          .signature p {
            font-weight: bold;
            font-size: 11pt;
            color: ${styles.headerBg};
            margin: 0;
          }
          
          @media print {
            body {
              padding: 19mm 25mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="sender-info">
            <strong>${personalInfo.fullName || "Your Name"}</strong>
            ${personalInfo.address ? `<div>${personalInfo.address}</div>` : ""}
            <div>${personalInfo.email || "email@example.com"}${personalInfo.phone ? " | " + personalInfo.phone : ""}</div>
            ${personalInfo.linkedin ? `<div><strong>LinkedIn:</strong> ${personalInfo.linkedin}</div>` : ""}
            ${personalInfo.portfolio ? `<div><strong>Portfolio:</strong> ${personalInfo.portfolio}</div>` : ""}
          </div>

          <div class="date">${today}</div>

          <div class="recipient-info">
            <div><strong>${jobInfo.hiringManager || "Hiring Manager"}</strong></div>
            <div>${jobInfo.company || "Company Name"}</div>
            ${jobInfo.position ? `<div><strong>Position:</strong> ${jobInfo.position}</div>` : ""}
            ${jobInfo.companyAddress ? `<div>${jobInfo.companyAddress}</div>` : ""}
          </div>
        </div>

        <div class="salutation">
          Dear ${jobInfo.hiringManager || "Hiring Manager"},
        </div>

        <div class="body">
          ${content.introduction ? `<p>${content.introduction}</p>` : ""}

          ${content.body ? `<p>${content.body}</p>` : ""}

          ${content.skills.length > 0 ? `
            <div class="section-title">Key Skills</div>
            <ul>
              ${content.skills.map(skill => `<li>${skill}</li>`).join("")}
            </ul>
          ` : ""}

          ${content.achievements.length > 0 ? `
            <div class="section-title">Notable Achievements</div>
            <ul>
              ${content.achievements.map(achievement => `<li>${achievement}</li>`).join("")}
            </ul>
          ` : ""}

          ${content.closing ? `<p>${content.closing}</p>` : ""}
        </div>

        <div class="closing">
          <p>Sincerely,</p>
          <div class="signature">
            <p>${personalInfo.fullName || "Your Name"}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={username} onLogout={onLogout} />

        <div className="dashboard-body cover-letter-builder-container">
          {/* Top Navigation Bar */}
          <nav className="cover-letter-nav no-print">
            <div className="nav-left">
              <button onClick={() => navigate("/student/resume")} className="nav-btn back">
                <ArrowLeft size={16} /> Back to Resume
              </button>
              <div className="nav-divider"></div>
              <div className="cover-letter-title">
                <FileText size={16} />
                <span>{formData.jobInfo.company || formData.personalInfo.fullName || 'Cover Letter'}</span>
              </div>
            </div>

            <div className="nav-center">
              <Check size={16} className="check-icon" />
              <span>Real-time Sync</span>
            </div>

            <div className="nav-right">
              <button 
                onClick={handleEnhanceCoverLetter}
                className="nav-btn enhance"
                disabled={isEnhancing}
              >
                <Sparkles size={14} /> {isEnhancing ? 'Enhancing...' : 'Enhance AI'}
              </button>
              <button onClick={handleRender} className="nav-btn">
                <RotateCw size={14} className={isRendering ? 'spin' : ''} /> Render
              </button>
              <button onClick={() => navigate("/student/resume")} className="nav-btn">
                <Save size={14} /> Save & Exit
              </button>
              <button
                onClick={handleSaveDraft}
                className="nav-btn save"
                disabled={isSaving}
              >
                <Check size={14} /> {isSaving ? 'Saving...' : 'Save Draft'}
              </button>
              <button 
                onClick={() => setShowHistory(!showHistory)}
                className="nav-btn"
              >
                <History size={14} /> Drafts ({draftHistory.length})
              </button>
            </div>
          </nav>

          {/* Message Bar */}
          {message && (
            <div className={`message-bar message-${message.type}`}>
              {message.type === "success" && <Check size={16} />}
              {message.type === "error" && <AlertCircle size={16} />}
              {message.type === "info" && <AlertCircle size={16} />}
              <span>{message.text}</span>
            </div>
          )}

          {/* Main Content */}
          <main className="cover-letter-main">
            {/* Left: Form Panel */}
            <div className="cover-letter-form-panel no-print">
              <div className="form-sections">
                <div className="section-tabs">
                  {SECTIONS.map(section => (
                    <button
                      key={section.id}
                      className={`section-tab ${activeSection === section.id ? "active" : ""}`}
                      onClick={() => setActiveSection(section.id)}
                    >
                      <FileText size={14} />
                      {section.name}
                    </button>
                  ))}
                </div>

                <div className="form-content">
                  <div className="form-header">
                    <h2>{SECTIONS.find(s => s.id === activeSection)?.name}</h2>
                  </div>
                  <div className="form-body">
                    {renderActiveSection()}
                  </div>
                </div>
              </div>
            </div>

            {/* Center: Preview Panel */}
            <div className="cover-letter-preview-panel">
              <div className="preview-controls">
                <div className="live-indicator">
                  <div className="pulse-dot"></div>
                  Live Preview ({template})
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

              <div className="preview-scroll">
                <div 
                  className={`preview-content ${isRendering ? 'rendering' : ''}`}
                  style={{ transform: `scale(${previewScale})`, transformOrigin: 'top center' }}
                >
                  <div className="preview-iframe-container">
                    <iframe
                      srcDoc={generatePreviewHTML()}
                      title="Cover Letter Preview"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                        background: "white"
                      }}
                    />
                  </div>
                  {isRendering && (
                    <div className="render-overlay">
                      <RotateCw size={48} className="spin" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Template Panel */}
            <div className="cover-letter-template-panel no-print">
              <div className="template-selector">
                <div className="template-tabs">
                  <button 
                    onClick={() => setActiveTemplateTab('Templates')}
                    className={`template-tab ${activeTemplateTab === 'Templates' ? 'active' : ''}`}
                  >
                    <FileText size={16} /> Templates
                  </button>
                  <button 
                    onClick={() => setActiveTemplateTab('Design')}
                    className={`template-tab ${activeTemplateTab === 'Design' ? 'active' : ''}`}
                  >
                    <Settings size={16} /> Design
                  </button>
                </div>

                <div className="template-toolbar">
                  <button className="toolbar-btn" title="Layout">
                    <Layout size={16} />
                  </button>
                  <button className="toolbar-btn" title="Colors">
                    <Palette size={16} />
                  </button>
                  <button className="toolbar-btn" title="Settings">
                    <Settings size={16} />
                  </button>
                </div>

                <div className="template-content">
                  {activeTemplateTab === 'Templates' && (
                    <div className="template-list">
                      {COVER_LETTER_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          onClick={() => setTemplate(tpl.id)}
                          className={`template-card ${template === tpl.id ? 'active' : ''}`}
                        >
                          {template === tpl.id && (
                            <div className="template-check">
                              <Check size={12} />
                            </div>
                          )}
                          
                          <div className={`template-initial ${template === tpl.id ? 'active' : ''}`}>
                            {tpl.initial}
                          </div>
                          
                          <div className="template-info">
                            <div className="template-name">{tpl.name}</div>
                            <p className="template-description">{tpl.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {activeTemplateTab === 'Design' && (
                    <div className="design-placeholder">
                      <div className="design-icon">
                        <Palette size={32} />
                      </div>
                      <p>Layout customization and color themes coming soon.</p>
                    </div>
                  )}
                </div>
              </div>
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
                <div className="ai-text">Elite AI is refining your cover letter...</div>
              </div>
            </div>
          )}

          {/* Draft History Modal */}
          {showHistory && (
            <div className="modal-overlay" onClick={() => setShowHistory(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Draft History</h3>
                  <button className="close-btn" onClick={() => setShowHistory(false)}>
                    <X size={16} />
                  </button>
                </div>

                <div className="drafts-list">
                  {draftHistory.length === 0 ? (
                    <p style={{ textAlign: "center", color: "#999", padding: "2rem" }}>
                      No drafts saved yet. Save your first cover letter!
                    </p>
                  ) : (
                    draftHistory.map(draft => (
                      <div key={draft.id} className="draft-item">
                        <div className="draft-info">
                          <div className="draft-title">{draft.title}</div>
                          <div className="draft-template">Template: {draft.template || 'Professional'}</div>
                          <div className="draft-date">
                            <Clock size={12} />
                            {new Date(draft.updated_at).toLocaleDateString()} at {new Date(draft.updated_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </div>
                        <div className="draft-actions">
                          <button
                            className="restore-btn"
                            onClick={() => handleLoadDraft(draft.id)}
                          >
                            Restore
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteDraft(draft.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CoverLetterGenerator;
