import React, { useState } from 'react';
import { 
  Plus, Trash2, Sparkles, ChevronDown, ChevronUp, 
  User, FileText, Briefcase, GraduationCap, Layout 
} from 'lucide-react';
import './SectionForm.css';

const SectionForm = ({ data, onChange, onEnhance, isEnhancing }) => {
  const [expandedSection, setExpandedSection] = useState('Personal');

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const updatePersonal = (field, value) => {
    onChange({ ...data, personalInfo: { ...data.personalInfo, [field]: value } });
  };

  const addArrayItem = (field, newItem) => {
    onChange({ ...data, [field]: [...data[field], newItem] });
  };

  const updateArrayItem = (field, id, update) => {
    onChange({
      ...data,
      [field]: data[field].map(item => item.id === id ? { ...item, ...update } : item)
    });
  };

  const removeArrayItem = (field, id) => {
    onChange({ ...data, [field]: data[field].filter(item => item.id !== id) });
  };

  const addTag = (field, value) => {
    if (value && !data[field].includes(value)) {
      onChange({ ...data, [field]: [...data[field], value] });
    }
  };

  const removeTag = (field, index) => {
    onChange({ ...data, [field]: data[field].filter((_, i) => i !== index) });
  };

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const renderAccordionItem = (id, label, icon, children) => (
    <div className="accordion-item">
      <button 
        onClick={() => toggleSection(id)}
        className="accordion-header"
      >
        <div className="accordion-header-left">
          <div className={`accordion-icon ${expandedSection === id ? 'active' : ''}`}>
            {icon}
          </div>
          <span>{label}</span>
        </div>
        {expandedSection === id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      {expandedSection === id && (
        <div className="accordion-content">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div className="section-form">
      <div className="section-form-container">
        {/* Personal Information */}
        {renderAccordionItem('Personal', 'Personal Information', <User size={20} />, (
          <div className="form-grid-2">
            <div className="form-field">
              <label>Full Name *</label>
              <input 
                type="text" 
                value={data.personalInfo.fullName} 
                onChange={e => updatePersonal('fullName', e.target.value)}
                placeholder="John Doe"
              />
            </div>
            <div className="form-field">
              <label>Location</label>
              <input 
                type="text" 
                value={data.personalInfo.location} 
                onChange={e => updatePersonal('location', e.target.value)}
                placeholder="San Francisco, CA"
              />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input 
                type="email" 
                value={data.personalInfo.email} 
                onChange={e => updatePersonal('email', e.target.value)}
                placeholder="john@example.com"
              />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input 
                type="text" 
                value={data.personalInfo.phone} 
                onChange={e => updatePersonal('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="form-field full-width">
              <label>Website</label>
              <input 
                type="text" 
                value={data.personalInfo.website} 
                onChange={e => updatePersonal('website', e.target.value)}
                placeholder="https://johndoe.com"
              />
            </div>
          </div>
        ))}

        {/* Professional Summary */}
        {renderAccordionItem('Summary', 'Professional Summary', <FileText size={20} />, (
          <div className="summary-section">
            <textarea 
              rows={6} 
              value={data.summary} 
              onChange={e => onChange({ ...data, summary: e.target.value })}
              placeholder="Describe your professional background, key achievements, and career objectives..."
            />
            <button 
              onClick={() => onEnhance('Professional Summary', data.summary)} 
              className="enhance-btn"
              disabled={isEnhancing}
            >
              <Sparkles size={14} /> {isEnhancing ? 'Enhancing...' : 'Optimize with AI'}
            </button>
          </div>
        ))}

        {/* Work Experience */}
        {renderAccordionItem('Experience', 'Work Experience', <Briefcase size={20} />, (
          <div className="experience-section">
            {data.experience.map(exp => (
              <div key={exp.id} className="experience-item">
                <button 
                  onClick={() => removeArrayItem('experience', exp.id)} 
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <div className="form-grid-2">
                  <input 
                    placeholder="Company" 
                    value={exp.company} 
                    onChange={e => updateArrayItem('experience', exp.id, { company: e.target.value })}
                  />
                  <input 
                    placeholder="Role" 
                    value={exp.role} 
                    onChange={e => updateArrayItem('experience', exp.id, { role: e.target.value })}
                  />
                </div>
                <div className="form-grid-2">
                  <input 
                    placeholder="Start (MM/YYYY)" 
                    value={exp.startDate} 
                    onChange={e => updateArrayItem('experience', exp.id, { startDate: e.target.value })}
                  />
                  <input 
                    placeholder="End (MM/YYYY or Present)" 
                    value={exp.endDate} 
                    onChange={e => updateArrayItem('experience', exp.id, { endDate: e.target.value })}
                  />
                </div>
                <input 
                  placeholder="Location" 
                  value={exp.location || ''} 
                  onChange={e => updateArrayItem('experience', exp.id, { location: e.target.value })}
                />
                <textarea 
                  rows={3} 
                  placeholder="Describe your responsibilities and achievements..." 
                  value={exp.description} 
                  onChange={e => updateArrayItem('experience', exp.id, { description: e.target.value })}
                />
                <button 
                  onClick={() => onEnhance('Work Experience Description', exp.description, exp.id)} 
                  className="enhance-btn-sm"
                  disabled={isEnhancing}
                >
                  <Sparkles size={12} /> Enhance
                </button>
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('experience', { 
                id: generateId(), 
                company: '', 
                role: '', 
                description: '', 
                location: '',
                startDate: '', 
                endDate: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Experience
            </button>
          </div>
        ))}

        {/* Education */}
        {renderAccordionItem('Education', 'Education', <GraduationCap size={20} />, (
          <div className="education-section">
            {data.education.map(edu => (
              <div key={edu.id} className="education-item">
                <button 
                  onClick={() => removeArrayItem('education', edu.id)} 
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <input 
                  placeholder="School/University" 
                  value={edu.school} 
                  onChange={e => updateArrayItem('education', edu.id, { school: e.target.value })}
                />
                <input 
                  placeholder="Degree/Major" 
                  value={edu.degree} 
                  onChange={e => updateArrayItem('education', edu.id, { degree: e.target.value })}
                />
                <div className="form-grid-2">
                  <input 
                    placeholder="Location" 
                    value={edu.location || ''} 
                    onChange={e => updateArrayItem('education', edu.id, { location: e.target.value })}
                  />
                  <input 
                    placeholder="Graduation Date" 
                    value={edu.graduationDate} 
                    onChange={e => updateArrayItem('education', edu.id, { graduationDate: e.target.value })}
                  />
                </div>
                <input 
                  placeholder="GPA (Optional)" 
                  value={edu.gpa} 
                  onChange={e => updateArrayItem('education', edu.id, { gpa: e.target.value })}
                />
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('education', { 
                id: generateId(), 
                school: '', 
                degree: '', 
                location: '',
                graduationDate: '', 
                gpa: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Education
            </button>
          </div>
        ))}

        {/* Skills & Tech */}
        {renderAccordionItem('Abilities', 'Skills & Tech', <Layout size={20} />, (
          <div className="skills-section">
            <div className="skill-group">
              <label>Programming & Tools</label>
              <div className="tag-list">
                {data.skills.map((s, i) => (
                  <span key={i} className="tag primary">
                    {s}
                    <button onClick={() => removeTag('skills', i)}>
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="input-with-button">
                <input 
                  ref={(ref) => { window.skillsInput = ref; }}
                  type="text" 
                  placeholder="Type skill..." 
                  onKeyDown={e => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      addTag('skills', e.target.value.trim());
                      e.target.value = '';
                    }
                  }}
                />
                <button 
                  className="add-skill-btn"
                  onClick={() => {
                    const input = window.skillsInput;
                    if (input && input.value.trim()) {
                      addTag('skills', input.value.trim());
                      input.value = '';
                    }
                  }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>
            
            <div className="skill-group">
              <label>Frameworks & DevOps</label>
              <div className="tag-list">
                {data.toolsAndTech.map((s, i) => (
                  <span key={i} className="tag dark">
                    {s}
                    <button onClick={() => removeTag('toolsAndTech', i)}>
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="input-with-button">
                <input 
                  ref={(ref) => { window.toolsInput = ref; }}
                  type="text" 
                  placeholder="Add framework or tool..." 
                  onKeyDown={e => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      addTag('toolsAndTech', e.target.value.trim());
                      e.target.value = '';
                    }
                  }}
                />
                <button 
                  className="add-skill-btn"
                  onClick={() => {
                    const input = window.toolsInput;
                    if (input && input.value.trim()) {
                      addTag('toolsAndTech', input.value.trim());
                      input.value = '';
                    }
                  }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>

            <div className="skill-group">
              <label>Languages Known</label>
              <div className="tag-list">
                {data.languages.map((s, i) => (
                  <span key={i} className="tag light">
                    {s}
                    <button onClick={() => removeTag('languages', i)}>
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="input-with-button">
                <input 
                  ref={(ref) => { window.languagesInput = ref; }}
                  type="text" 
                  placeholder="Add language..." 
                  onKeyDown={e => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      addTag('languages', e.target.value.trim());
                      e.target.value = '';
                    }
                  }}
                />
                <button 
                  className="add-skill-btn"
                  onClick={() => {
                    const input = window.languagesInput;
                    if (input && input.value.trim()) {
                      addTag('languages', input.value.trim());
                      input.value = '';
                    }
                  }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Projects */}
        {renderAccordionItem('Projects', 'Key Projects', <Layout size={20} />, (
          <div className="projects-section">
            {data.projects.map(proj => (
              <div key={proj.id} className="project-item">
                <button 
                  onClick={() => removeArrayItem('projects', proj.id)}
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <input 
                  placeholder="Project Name" 
                  value={proj.name} 
                  onChange={e => updateArrayItem('projects', proj.id, { name: e.target.value })}
                />
                <textarea 
                  rows={2} 
                  placeholder="Project description..." 
                  value={proj.description} 
                  onChange={e => updateArrayItem('projects', proj.id, { description: e.target.value })}
                />
                <input 
                  placeholder="Tech Stack (e.g., React, Node.js)" 
                  value={proj.techStack || ''} 
                  onChange={e => updateArrayItem('projects', proj.id, { techStack: e.target.value })}
                />
                <input 
                  placeholder="Project link (optional)" 
                  value={proj.link || ''} 
                  onChange={e => updateArrayItem('projects', proj.id, { link: e.target.value })}
                />
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('projects', { 
                id: generateId(), 
                name: '', 
                description: '', 
                techStack: '',
                link: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Project
            </button>
          </div>
        ))}

        {/* Certifications */}
        {renderAccordionItem('Certifications', 'Certifications', <FileText size={20} />, (
          <div className="certifications-section">
            {data.certifications.map(cert => (
              <div key={cert.id} className="certification-item">
                <button 
                  onClick={() => removeArrayItem('certifications', cert.id)} 
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <input 
                  placeholder="Certification Name" 
                  value={cert.name} 
                  onChange={e => updateArrayItem('certifications', cert.id, { name: e.target.value })}
                />
                <div className="form-grid-2">
                  <input 
                    placeholder="Issuer" 
                    value={cert.issuer} 
                    onChange={e => updateArrayItem('certifications', cert.id, { issuer: e.target.value })}
                  />
                  <input 
                    placeholder="Date" 
                    value={cert.date} 
                    onChange={e => updateArrayItem('certifications', cert.id, { date: e.target.value })}
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('certifications', { 
                id: generateId(), 
                name: '', 
                issuer: '', 
                date: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Certification
            </button>
          </div>
        ))}

        {/* Achievements */}
        {renderAccordionItem('Recognition', 'Achievements', <Sparkles size={20} />, (
          <div className="achievements-section">
            {data.achievements.map(ach => (
              <div key={ach.id} className="achievement-item">
                <button 
                  onClick={() => removeArrayItem('achievements', ach.id)} 
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <input 
                  placeholder="Achievement Title" 
                  value={ach.title} 
                  onChange={e => updateArrayItem('achievements', ach.id, { title: e.target.value })}
                />
                <textarea 
                  rows={2} 
                  placeholder="Description and impact..." 
                  value={ach.description} 
                  onChange={e => updateArrayItem('achievements', ach.id, { description: e.target.value })}
                />
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('achievements', { 
                id: generateId(), 
                title: '', 
                description: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Achievement
            </button>
          </div>
        ))}

        {/* Internships */}
        {renderAccordionItem('Internships', 'Internships', <Briefcase size={20} />, (
          <div className="internships-section">
            {data.internships.map(intern => (
              <div key={intern.id} className="internship-item">
                <button 
                  onClick={() => removeArrayItem('internships', intern.id)} 
                  className="delete-btn"
                >
                  <Trash2 size={16} />
                </button>
                <input 
                  placeholder="Organization" 
                  value={intern.company} 
                  onChange={e => updateArrayItem('internships', intern.id, { company: e.target.value })}
                />
                <input 
                  placeholder="Role" 
                  value={intern.role} 
                  onChange={e => updateArrayItem('internships', intern.id, { role: e.target.value })}
                />
                <input 
                  placeholder="Duration (e.g., Summer 2023)" 
                  value={intern.duration || ''} 
                  onChange={e => updateArrayItem('internships', intern.id, { duration: e.target.value })}
                />
                <textarea 
                  rows={2} 
                  placeholder="Details and responsibilities..." 
                  value={intern.description} 
                  onChange={e => updateArrayItem('internships', intern.id, { description: e.target.value })}
                />
              </div>
            ))}
            <button 
              onClick={() => addArrayItem('internships', { 
                id: generateId(), 
                company: '', 
                role: '', 
                duration: '', 
                description: '' 
              })} 
              className="add-btn"
            >
              <Plus size={16} /> Add Internship
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SectionForm;
