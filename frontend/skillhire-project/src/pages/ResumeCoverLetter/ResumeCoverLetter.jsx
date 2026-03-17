import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import './ResumeCoverLetter.css';
import { FileText, Mail, ArrowRight, ExternalLink } from 'lucide-react';

const ResumeCoverLetter = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [showResumeBuilder, setShowResumeBuilder] = useState(false);

  const handleResumeClick = () => {
    // Navigate to integrated resume builder
    navigate('/student/resume/builder');
  };

  const handleCoverLetterClick = () => {
    navigate('/student/cover-letter/generator');
  };

  // If showing embedded resume builder
  if (showResumeBuilder) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />
          <div className="dashboard-body" style={{ padding: 0, height: 'calc(100vh - 60px)' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              padding: '10px 20px', 
              background: '#f8f9fa', 
              borderBottom: '1px solid #e0e0e0' 
            }}>
              <button 
                onClick={() => setShowResumeBuilder(false)}
                style={{
                  padding: '8px 16px',
                  background: '#6366f1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                ← Back to Options
              </button>
              <span style={{ fontSize: '14px', color: '#666' }}>EliteResume AI Builder</span>
            </div>
            <iframe 
              src="http://localhost:3000"
              style={{ 
                width: '100%', 
                height: 'calc(100% - 50px)', 
                border: 'none' 
              }}
              title="Resume Builder"
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />

        <div className="resume-cover-letter-content">
          <div className="resume-cover-letter-header">
            <h1>Resume & Cover Letter Generator</h1>
            <p>Create professional resumes and cover letters with AI-powered tools</p>
          </div>

          <div className="generator-options">
            <div className="generator-card resume-card" onClick={handleResumeClick}>
              <div className="card-icon">
                <FileText size={48} />
              </div>
              <div className="card-content">
                <h2>EliteResume AI Builder</h2>
                <p>AI-powered resume builder with smart parsing, content enhancement, and 5 professional templates integrated within your dashboard.</p>
                <button className="generator-btn">
                  Create Resume
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>

            <div className="generator-card cover-letter-card" onClick={handleCoverLetterClick}>
              <div className="card-icon">
                <Mail size={48} />
              </div>
              <div className="card-content">
                <h2>Generate Cover Letter</h2>
                <p>Write compelling cover letters tailored to specific job positions and companies.</p>
                <button className="generator-btn">
                  Get Started
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="features-section">
            <h3>EliteResume AI Features</h3>
            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon">🤖</div>
                <div className="feature-text">
                  <h4>AI-Powered Parsing</h4>
                  <p>Paste existing resume text and let AI structure it automatically</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✨</div>
                <div className="feature-text">
                  <h4>Content Enhancement</h4>
                  <p>AI improves your resume content for maximum impact</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🎨</div>
                <div className="feature-text">
                  <h4>5 Professional Templates</h4>
                  <p>Classic, Engineering Modern, ModernCV, SB2Nov, and more</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">⚡</div>
                <div className="feature-text">
                  <h4>Live Preview</h4>
                  <p>See changes in real-time as you edit your resume</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResumeCoverLetter;
