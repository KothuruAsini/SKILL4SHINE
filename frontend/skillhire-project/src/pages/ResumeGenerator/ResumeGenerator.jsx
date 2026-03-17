import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./ResumeGenerator.css";
import { ArrowLeft, Download, Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

const ResumeGenerator = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const username = user?.name || user?.username || "Student";

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    personalInfo: {
      fullName: user?.username || "",
      email: user?.email || "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      portfolio: "",
      professionalSummary: ""
    },
    experience: [{
      jobTitle: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: ""
    }],
    education: [{
      degree: "",
      institution: "",
      location: "",
      graduationDate: "",
      gpa: "",
      honors: ""
    }],
    skills: [],
    certifications: [],
    projects: []
  });

  const [newSkill, setNewSkill] = useState("");

  const handleInputChange = (section, field, value, index = null) => {
    setFormData(prev => {
      if (index !== null) {
        const updatedArray = [...prev[section]];
        updatedArray[index] = { ...updatedArray[index], [field]: value };
        return { ...prev, [section]: updatedArray };
      } else if (typeof prev[section] === 'object' && !Array.isArray(prev[section])) {
        return { ...prev, [section]: { ...prev[section], [field]: value } };
      } else {
        return { ...prev, [section]: value };
      }
    });
  };

  const addExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, {
        jobTitle: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        description: ""
      }]
    }));
  };

  const removeExperience = (index) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, {
        degree: "",
        institution: "",
        location: "",
        graduationDate: "",
        gpa: "",
        honors: ""
      }]
    }));
  };

  const removeEducation = (index) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const generateResumeHTML = () => {
    const { personalInfo, experience, education, skills } = formData;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${personalInfo.fullName} - Resume</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .name { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
          .contact { color: #666; margin-bottom: 20px; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 20px; font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 15px; }
          .job-title { font-weight: bold; font-size: 16px; }
          .company { font-style: italic; color: #666; }
          .date { color: #666; font-size: 14px; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 15px; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="name">${personalInfo.fullName}</div>
          <div class="contact">
            ${personalInfo.email ? personalInfo.email : ''} ${personalInfo.phone ? '| ' + personalInfo.phone : ''} ${personalInfo.location ? '| ' + personalInfo.location : ''}
          </div>
          <div class="contact">
            ${personalInfo.linkedin ? 'LinkedIn: ' + personalInfo.linkedin : ''} ${personalInfo.github ? '| GitHub: ' + personalInfo.github : ''} ${personalInfo.portfolio ? '| Portfolio: ' + personalInfo.portfolio : ''}
          </div>
        </div>

        ${personalInfo.professionalSummary ? `
        <div class="section">
          <div class="section-title">Professional Summary</div>
          <p>${personalInfo.professionalSummary}</p>
        </div>
        ` : ''}

        ${experience.some(exp => exp.jobTitle || exp.company) ? `
        <div class="section">
          <div class="section-title">Work Experience</div>
          ${experience.filter(exp => exp.jobTitle || exp.company).map(exp => `
            <div style="margin-bottom: 20px;">
              <div class="job-title">${exp.jobTitle}</div>
              <div class="company">${exp.company} ${exp.location ? '- ' + exp.location : ''}</div>
              <div class="date">${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}</div>
              ${exp.description ? `<p style="margin-top: 10px;">${exp.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${education.some(edu => edu.degree || edu.institution) ? `
        <div class="section">
          <div class="section-title">Education</div>
          ${education.filter(edu => edu.degree || edu.institution).map(edu => `
            <div style="margin-bottom: 15px;">
              <div class="job-title">${edu.degree}</div>
              <div class="company">${edu.institution} ${edu.location ? '- ' + edu.location : ''}</div>
              <div class="date">${edu.graduationDate} ${edu.gpa ? '| GPA: ' + edu.gpa : ''} ${edu.honors ? '| ' + edu.honors : ''}</div>
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${skills.length > 0 ? `
        <div class="section">
          <div class="section-title">Skills</div>
          <div class="skills">
            ${skills.map(skill => `<span class="skill">${skill}</span>`).join('')}
          </div>
        </div>
        ` : ''}
      </body>
      </html>
    `;
  };

  const downloadResume = () => {
    const htmlContent = generateResumeHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="form-section">
            <h2>Personal Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.personalInfo.fullName}
                  onChange={(e) => handleInputChange('personalInfo', 'fullName', e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.personalInfo.email}
                  onChange={(e) => handleInputChange('personalInfo', 'email', e.target.value)}
                  placeholder="john@email.com"
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.personalInfo.phone}
                  onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)}
                  placeholder="+1 555 123 4567"
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={formData.personalInfo.location}
                  onChange={(e) => handleInputChange('personalInfo', 'location', e.target.value)}
                  placeholder="City, State/Country"
                />
              </div>
              <div className="form-group">
                <label>LinkedIn</label>
                <input
                  type="url"
                  value={formData.personalInfo.linkedin}
                  onChange={(e) => handleInputChange('personalInfo', 'linkedin', e.target.value)}
                  placeholder="https://linkedin.com/in/johndoe"
                />
              </div>
              <div className="form-group">
                <label>GitHub</label>
                <input
                  type="url"
                  value={formData.personalInfo.github}
                  onChange={(e) => handleInputChange('personalInfo', 'github', e.target.value)}
                  placeholder="https://github.com/johndoe"
                />
              </div>
              <div className="form-group">
                <label>Portfolio</label>
                <input
                  type="url"
                  value={formData.personalInfo.portfolio}
                  onChange={(e) => handleInputChange('personalInfo', 'portfolio', e.target.value)}
                  placeholder="https://johndoe.com"
                />
              </div>
              <div className="form-group full-width">
                <label>Professional Summary</label>
                <textarea
                  value={formData.personalInfo.professionalSummary}
                  onChange={(e) => handleInputChange('personalInfo', 'professionalSummary', e.target.value)}
                  placeholder="Write a brief summary about your experience and career goals."
                  rows="4"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <>
            <div className="form-section">
              <h2>Work Experience</h2>
              {formData.experience.map((exp, index) => (
                <div key={index} className="experience-item">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Job Title</label>
                      <input
                        type="text"
                        value={exp.jobTitle}
                        onChange={(e) => handleInputChange('experience', 'jobTitle', e.target.value, index)}
                        placeholder="Software Engineer"
                      />
                    </div>
                    <div className="form-group">
                      <label>Company</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => handleInputChange('experience', 'company', e.target.value, index)}
                        placeholder="Tech Company Inc."
                      />
                    </div>
                    <div className="form-group">
                      <label>Location</label>
                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) => handleInputChange('experience', 'location', e.target.value, index)}
                        placeholder="City, State"
                      />
                    </div>
                    <div className="form-group">
                      <label>Start Date</label>
                      <input
                        type="month"
                        value={exp.startDate}
                        onChange={(e) => handleInputChange('experience', 'startDate', e.target.value, index)}
                      />
                    </div>
                    <div className="form-group">
                      <label>End Date</label>
                      <input
                        type="month"
                        value={exp.endDate}
                        onChange={(e) => handleInputChange('experience', 'endDate', e.target.value, index)}
                        disabled={exp.isCurrent}
                      />
                    </div>
                    <div className="form-group checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={exp.isCurrent}
                          onChange={(e) => handleInputChange('experience', 'isCurrent', e.target.checked, index)}
                        />
                        Current Position
                      </label>
                    </div>
                    <div className="form-group full-width">
                      <label>Description</label>
                      <textarea
                        value={exp.description}
                        onChange={(e) => handleInputChange('experience', 'description', e.target.value, index)}
                        placeholder="Describe your responsibilities and achievements..."
                        rows="3"
                      />
                    </div>
                  </div>
                  {formData.experience.length > 1 && (
                    <button className="remove-btn" onClick={() => removeExperience(index)}>
                      <Trash2 size={16} /> Remove Experience
                    </button>
                  )}
                </div>
              ))}
              <button className="add-btn" onClick={addExperience}>
                <Plus size={16} /> Add Experience
              </button>
            </div>

            <div className="form-section">
              <h2>Education</h2>
              {formData.education.map((edu, index) => (
                <div key={index} className="education-item">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Degree</label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => handleInputChange('education', 'degree', e.target.value, index)}
                        placeholder="Bachelor of Science in Computer Science"
                      />
                    </div>
                    <div className="form-group">
                      <label>Institution</label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => handleInputChange('education', 'institution', e.target.value, index)}
                        placeholder="University Name"
                      />
                    </div>
                    <div className="form-group">
                      <label>Location</label>
                      <input
                        type="text"
                        value={edu.location}
                        onChange={(e) => handleInputChange('education', 'location', e.target.value, index)}
                        placeholder="City, State"
                      />
                    </div>
                    <div className="form-group">
                      <label>Graduation Date</label>
                      <input
                        type="month"
                        value={edu.graduationDate}
                        onChange={(e) => handleInputChange('education', 'graduationDate', e.target.value, index)}
                      />
                    </div>
                    <div className="form-group">
                      <label>GPA</label>
                      <input
                        type="text"
                        value={edu.gpa}
                        onChange={(e) => handleInputChange('education', 'gpa', e.target.value, index)}
                        placeholder="3.8"
                      />
                    </div>
                    <div className="form-group">
                      <label>Honors/Awards</label>
                      <input
                        type="text"
                        value={edu.honors}
                        onChange={(e) => handleInputChange('education', 'honors', e.target.value, index)}
                        placeholder="Summa Cum Laude, Dean's List"
                      />
                    </div>
                  </div>
                  {formData.education.length > 1 && (
                    <button className="remove-btn" onClick={() => removeEducation(index)}>
                      <Trash2 size={16} /> Remove Education
                    </button>
                  )}
                </div>
              ))}
              <button className="add-btn" onClick={addEducation}>
                <Plus size={16} /> Add Education
              </button>
            </div>

            <div className="skills-section">
              <h3>Key Skills</h3>
              <div className="skill-input-group">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g. React, Node.js, Python"
                  onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                />
                <button className="add-skill-btn" onClick={addSkill}>Add</button>
              </div>
              {formData.skills.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {formData.skills.map((skill, index) => (
                    <span key={index} style={{
                      background: '#f0f0f0',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '15px',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      {skill}
                      <button
                        onClick={() => removeSkill(index)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc3545',
                          cursor: 'pointer',
                          padding: '0',
                          fontSize: '0.8rem'
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </>
        );

      case 3:
        return (
          <div className="review-section">
            <div className="review-summary">
              <div className="review-item">
                <h3>Personal Information</h3>
                <p><strong>Name:</strong> {formData.personalInfo.fullName || 'Not provided'}</p>
                <p><strong>Email:</strong> {formData.personalInfo.email || 'Not provided'}</p>
                <p><strong>Phone:</strong> {formData.personalInfo.phone || 'Not provided'}</p>
                <p><strong>Location:</strong> {formData.personalInfo.location || 'Not provided'}</p>
                {formData.personalInfo.professionalSummary && (
                  <p><strong>Summary:</strong> {formData.personalInfo.professionalSummary}</p>
                )}
              </div>

              <div className="review-item">
                <h3>Experience ({formData.experience.filter(exp => exp.jobTitle || exp.company).length})</h3>
                {formData.experience.filter(exp => exp.jobTitle || exp.company).map((exp, index) => (
                  <div key={index} style={{ marginBottom: '1rem' }}>
                    <p><strong>{exp.jobTitle}</strong> at {exp.company}</p>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>
                      {exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}
                    </p>
                  </div>
                ))}
                {formData.experience.filter(exp => exp.jobTitle || exp.company).length === 0 && (
                  <p>No experience added yet.</p>
                )}
              </div>

              <div className="review-item">
                <h3>Education ({formData.education.filter(edu => edu.degree || edu.institution).length})</h3>
                {formData.education.filter(edu => edu.degree || edu.institution).map((edu, index) => (
                  <div key={index} style={{ marginBottom: '1rem' }}>
                    <p><strong>{edu.degree}</strong></p>
                    <p>{edu.institution} - {edu.graduationDate}</p>
                  </div>
                ))}
                {formData.education.filter(edu => edu.degree || edu.institution).length === 0 && (
                  <p>No education added yet.</p>
                )}
              </div>

              <div className="review-item">
                <h3>Skills ({formData.skills.length})</h3>
                <p>{formData.skills.length > 0 ? formData.skills.join(', ') : 'No skills added yet.'}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={username} onLogout={onLogout} />

        <div className="dashboard-body">
          <div className="resume-generator-content">
          <div className="generator-header">
            <button className="back-btn" onClick={() => navigate("/student/resume")}>
              <ArrowLeft size={16} /> Back
            </button>
            <h1>Resume Generator</h1>
          </div>

          <div className="steps-indicator">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}><span>Profile</span></div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}><span>Experience</span></div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}><span>Review</span></div>
          </div>

          <div className="form-container">
            {renderStepContent()}

            <div className="form-navigation">
              {currentStep > 1 && (
                <button className="nav-btn secondary" onClick={prevStep}>
                  <ChevronLeft size={16} /> Previous
                </button>
              )}
              {currentStep < 3 && (
                <button className="nav-btn primary" onClick={nextStep}>
                  Next <ChevronRight size={16} />
                </button>
              )}
              {currentStep === 3 && (
                <button className="nav-btn primary" onClick={() => setCurrentStep(4)}>
                  Preview Resume
                </button>
              )}
            </div>
          </div>

          {currentStep === 4 && (
            <div className="resume-preview">
              <div className="preview-header">
                <h2>Resume Preview</h2>
                <button className="download-btn" onClick={downloadResume}>
                  <Download size={16} /> Download HTML
                </button>
              </div>
              <div className="resume-display">
                <div dangerouslySetInnerHTML={{ __html: generateResumeHTML() }} />
              </div>
              <div className="preview-actions">
                <button className="nav-btn secondary" onClick={() => setCurrentStep(3)}>
                  Edit
                </button>
                <button className="nav-btn primary" onClick={downloadResume}>
                  <Download size={16} /> Download Resume
                </button>
              </div>
            </div>
          )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResumeGenerator;
