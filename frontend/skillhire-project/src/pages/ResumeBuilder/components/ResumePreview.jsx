import React from 'react';
import './ResumePreview.css';

const ResumePreview = ({ data, template }) => {
  const { 
    personalInfo, summary, experience, education, projects, 
    skills, toolsAndTech, languages, certifications, 
    achievements, internships 
  } = data;

  // Shared UI components
  const Tag = ({ text, dark = false }) => (
    <span className={`resume-tag ${dark ? 'dark' : 'light'}`}>
      {text}
    </span>
  );

  const SectionTitle = ({ title, color = "default", border = "default" }) => (
    <h2 className={`section-title ${color} ${border}`}>
      {title}
    </h2>
  );

  // Template 1: Classic
  const renderClassic = () => (
    <div className="resume-template classic" id="resume-content">
      <header className="classic-header">
        <h1>{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="contact-info">
          <span>{personalInfo.location}</span>
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span className="website">{personalInfo.website}</span>
        </div>
      </header>

      <p className="summary-text">{summary}</p>

      <div className="classic-grid">
        <div className="main-content">
          <section>
            <SectionTitle title="Experience" />
            {experience.map(exp => (
              <div key={exp.id} className="experience-block">
                <div className="experience-header">
                  <span className="exp-title">{exp.role} @ {exp.company}</span>
                  <span className="exp-dates">{exp.startDate} - {exp.endDate}</span>
                </div>
                <p className="exp-description">{exp.description}</p>
              </div>
            ))}
          </section>

          {internships.length > 0 && (
            <section>
              <SectionTitle title="Internships" />
              {internships.map(intern => (
                <div key={intern.id} className="internship-block">
                  <div className="internship-header">
                    <span>{intern.role} — {intern.company}</span>
                    <span>{intern.duration}</span>
                  </div>
                  <p>{intern.description}</p>
                </div>
              ))}
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <SectionTitle title="Key Projects" />
              {projects.map(proj => (
                <div key={proj.id} className="project-block">
                  <div className="project-name">{proj.name}</div>
                  <p>{proj.description}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="sidebar-content">
          <section>
            <SectionTitle title="Core Stack" />
            <div className="tag-container">
              <div className="skill-group-label">Programming Languages:</div>
              {skills.map((s, i) => <Tag key={i} text={s} dark />)}
              
              <div className="skill-group-label" style={{marginTop: '8px'}}>Frameworks & Tools:</div>
              {toolsAndTech.map((s, i) => <Tag key={i} text={s} />)}
            </div>
          </section>

          <section>
            <SectionTitle title="Education" />
            {education.map(edu => (
              <div key={edu.id} className="education-block">
                <div className="edu-school">{edu.school}</div>
                <div className="edu-degree">{edu.degree}</div>
              </div>
            ))}
          </section>

          {certifications.length > 0 && (
            <section>
              <SectionTitle title="Certifications" />
              {certifications.map(cert => (
                <div key={cert.id} className="certification-block">
                  <div className="cert-name">{cert.name}</div>
                  <div className="cert-issuer">{cert.issuer}</div>
                  {cert.date && <div className="cert-date">{cert.date}</div>}
                </div>
              ))}
            </section>
          )}

          {achievements.length > 0 && (
            <section>
              <SectionTitle title="Achievements" />
              <ul className="achievements-list">
                {achievements.map(ach => (
                  <li key={ach.id}>
                    <span className="ach-title">{ach.title}:</span> {ach.description}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <SectionTitle title="Languages" />
            <div className="languages-list">
              {languages.map((l, i) => <span key={i} className="language-tag">{l}</span>)}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  // Template 2: Engineering Classic
  const renderEngineeringClassic = () => (
    <div className="resume-template engineering-classic" id="resume-content">
      <div className="header-center">
        <h1>{personalInfo.fullName}</h1>
        <div className="contact-row">
          <span>{personalInfo.location}</span>
          <span>•</span>
          <span>{personalInfo.phone}</span>
          <span>•</span>
          <span className="email">{personalInfo.email}</span>
        </div>
      </div>

      <section>
        <h2 className="section-heading">Education</h2>
        {education.map(edu => (
          <div key={edu.id} className="edu-row">
            <div><span className="bold">{edu.school}</span>, {edu.degree}</div>
            <div className="date-right">{edu.graduationDate}</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="section-heading">Technical Skills</h2>
        <div className="skills-grid">
          <div><strong>Languages:</strong> {languages.join(', ')}</div>
          <div><strong>Technologies:</strong> {skills.join(', ')}</div>
          <div><strong>Tools:</strong> {toolsAndTech.join(', ')}</div>
        </div>
      </section>

      {certifications.length > 0 && (
        <section>
          <h2 className="section-heading">Certifications</h2>
          {certifications.map(cert => (
            <div key={cert.id} className="cert-row">
              <div><strong>{cert.name}</strong> — {cert.issuer}</div>
              {cert.date && <div className="date-right">{cert.date}</div>}
            </div>
          ))}
        </section>
      )}

      <section>
        <h2 className="section-heading">Experience</h2>
        {experience.map(exp => (
          <div key={exp.id} className="exp-block">
            <div className="exp-header-row">
              <span className="company-name">{exp.company}</span>
              <span className="dates">{exp.startDate} – {exp.endDate}</span>
            </div>
            <div className="role-title">{exp.role}</div>
            <p className="description-indented">{exp.description}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="section-heading">Projects & Internships</h2>
        <div className="projects-list">
          {internships.map(intern => (
            <div key={intern.id}>
              <span className="project-title">{intern.company}:</span> {intern.description}
            </div>
          ))}
          {projects.map(proj => (
            <div key={proj.id}>
              <span className="project-title">{proj.name}:</span> {proj.description}
            </div>
          ))}
        </div>
      </section>

      {achievements.length > 0 && (
        <section>
          <h2 className="section-heading">Recognition</h2>
          <ul className="recognition-list">
            {achievements.map(ach => (
              <li key={ach.id}><strong>{ach.title}:</strong> {ach.description}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  // Template 3: Engineering Modern
  const renderEngineeringModern = () => (
    <div className="resume-template engineering-modern" id="resume-content">
      <div className="modern-header">
        <div>
          <h1 className="modern-name">{personalInfo.fullName}</h1>
          <div className="modern-contact">
            <span>{personalInfo.email}</span>
            <span>{personalInfo.phone}</span>
            <span>{personalInfo.location}</span>
          </div>
        </div>
        <div className="website-badge">
          {personalInfo.website}
        </div>
      </div>

      <div className="modern-grid">
        <div className="modern-main">
          <section>
            <h2 className="modern-section-title">Experience</h2>
            <div className="experience-timeline">
              {experience.map(exp => (
                <div key={exp.id} className="timeline-item">
                  <div className="timeline-header">
                    <h3>{exp.role}</h3>
                    <span className="timeline-dates">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <div className="company-label">{exp.company}</div>
                  <p>{exp.description}</p>
                </div>
              ))}
            </div>
          </section>

          {projects.length > 0 && (
            <section>
              <h2 className="modern-section-title">Featured Projects</h2>
              <div className="projects-grid">
                {projects.map(proj => (
                  <div key={proj.id} className="project-card">
                    <h4>{proj.name}</h4>
                    <p>{proj.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="modern-sidebar">
          <section>
            <h2 className="modern-section-title">Skills</h2>
            <div className="skills-tags">
              {skills.map((s, i) => <Tag key={i} text={s} dark />)}
              {toolsAndTech.map((s, i) => <Tag key={i} text={s} />)}
            </div>
          </section>

          <section>
            <h2 className="modern-section-title">Education</h2>
            {education.map(edu => (
              <div key={edu.id} className="edu-item">
                <div className="edu-name">{edu.school}</div>
                <div className="edu-detail">{edu.degree}</div>
              </div>
            ))}
          </section>

          {certifications.length > 0 && (
            <section>
              <h2 className="modern-section-title">Certifications</h2>
              {certifications.map(cert => (
                <div key={cert.id} className="cert-item">
                  <div className="cert-entry">{cert.name}</div>
                  <div className="cert-detail">{cert.issuer}</div>
                  {cert.date && <div className="cert-date">{cert.date}</div>}
                </div>
              ))}
            </section>
          )}

          <section>
            <h2 className="modern-section-title">Languages</h2>
            <div className="languages-modern">
              {languages.map((l, i) => <div key={i}>• {l}</div>)}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  // Template 4: ModernCV
  const renderModernCV = () => (
    <div className="resume-template modern-cv" id="resume-content">
      <aside className="cv-sidebar">
        <div>
          <h1 className="cv-name">{personalInfo.fullName}</h1>
          <p className="cv-tagline">Full-Stack Professional</p>
        </div>

        <section>
          <h3 className="cv-sidebar-title">Contact</h3>
          <div className="cv-contact">
            <div>{personalInfo.email}</div>
            <div>{personalInfo.phone}</div>
            <div className="break-word">{personalInfo.website}</div>
            <div>{personalInfo.location}</div>
          </div>
        </section>

        <section>
          <h3 className="cv-sidebar-title">Competencies</h3>
          <div className="competencies">
            <div>
              <span className="competency-label">Technologies</span>
              <p>{skills.join(', ')}</p>
            </div>
            <div>
              <span className="competency-label">Tools</span>
              <p>{toolsAndTech.join(', ')}</p>
            </div>
          </div>
        </section>

        {languages.length > 0 && (
          <section>
            <h3 className="cv-sidebar-title">Languages</h3>
            <div className="cv-languages">
              {languages.map((l, i) => <div key={i} className="cv-language">• {l}</div>)}
            </div>
          </section>
        )}

        <section>
          <h3 className="cv-sidebar-title">Academic</h3>
          {education.map(edu => (
            <div key={edu.id} className="cv-education">
              <div className="cv-school">{edu.school}</div>
              <div className="cv-degree">{edu.degree}</div>
            </div>
          ))}
        </section>

        {certifications.length > 0 && (
          <section>
            <h3 className="cv-sidebar-title">Certifications</h3>
            {certifications.map(cert => (
              <div key={cert.id} className="cv-certification">
                <div className="cv-cert-name">{cert.name}</div>
                <div className="cv-cert-issuer">{cert.issuer}</div>
                {cert.date && <div className="cv-cert-date">{cert.date}</div>}
              </div>
            ))}
          </section>
        )}
      </aside>

      <main className="cv-main">
        <section>
          <h2 className="cv-main-title">Executive Summary</h2>
          <p className="cv-summary">{summary}</p>
        </section>

        <section>
          <h2 className="cv-main-title">Experience Trajectory</h2>
          <div className="trajectory">
            {experience.map(exp => (
              <div key={exp.id} className="trajectory-item">
                <div className="trajectory-dot"></div>
                <div className="trajectory-header">
                  <h3>{exp.role}</h3>
                  <span>{exp.startDate} - {exp.endDate}</span>
                </div>
                <div className="trajectory-company">{exp.company}</div>
                <p>{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        {achievements.length > 0 && (
          <section>
            <h2 className="cv-main-title">Awards & Honors</h2>
            <div className="awards-grid">
              {achievements.map(ach => (
                <div key={ach.id} className="award-card">
                  <div className="award-title">{ach.title}</div>
                  <div className="award-desc">{ach.description}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );

  // Template 5: SB2Nov
  const renderSB2Nov = () => (
    <div className="resume-template sb2nov" id="resume-content">
      <div className="sb2-header">
        <h1>{personalInfo.fullName}</h1>
        <div className="sb2-contact">
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span>{personalInfo.location}</span>
          <span className="website">{personalInfo.website}</span>
        </div>
      </div>

      <div className="sb2-grid">
        <div className="sb2-sidebar">
          <section>
            <h3 className="sb2-sidebar-title">Philosophy</h3>
            <p className="sb2-philosophy">{summary}</p>
          </section>

          <section>
            <h3 className="sb2-sidebar-title">Hard Skills</h3>
            <div className="sb2-skills">
              <div>
                <div className="skill-label">Stack</div>
                <div className="sb2-tags">
                  {skills.slice(0, 8).map((s, i) => <Tag key={i} text={s} dark />)}
                </div>
              </div>
              <div>
                <div className="skill-label">Ecosystem</div>
                <div className="sb2-tags">
                  {toolsAndTech.slice(0, 8).map((s, i) => <Tag key={i} text={s} />)}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="sb2-sidebar-title">Academics</h3>
            {education.map(edu => (
              <div key={edu.id} className="sb2-education">
                <div className="sb2-school">{edu.school}</div>
                <div className="sb2-degree">{edu.degree}</div>
              </div>
            ))}
          </section>

          {languages.length > 0 && (
            <section>
              <h3 className="sb2-sidebar-title">Languages</h3>
              <div className="sb2-languages">
                {languages.map((l, i) => <div key={i} className="sb2-language-tag">{l}</div>)}
              </div>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h3 className="sb2-sidebar-title">Certifications</h3>
              {certifications.map(cert => (
                <div key={cert.id} className="sb2-certification">
                  <div className="sb2-cert-name">{cert.name}</div>
                  <div className="sb2-cert-issuer">{cert.issuer}</div>
                  {cert.date && <div className="sb2-cert-date">{cert.date}</div>}
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="sb2-main">
          <section>
            <h3 className="sb2-main-title">Milestones</h3>
            {experience.map(exp => (
              <div key={exp.id} className="sb2-milestone">
                <div className="milestone-header">
                  <h4>{exp.role}</h4>
                  <span>{exp.startDate} — {exp.endDate}</span>
                </div>
                <div className="milestone-company">{exp.company}</div>
                <p>{exp.description}</p>
              </div>
            ))}
          </section>

          {internships.length > 0 && (
            <section>
              <h3 className="sb2-main-title">Placement</h3>
              {internships.map(intern => (
                <div key={intern.id} className="sb2-placement">
                  <div className="placement-header">
                    <h4>{intern.role}</h4>
                    <span>{intern.duration}</span>
                  </div>
                  <div className="placement-company">{intern.company}</div>
                  <p>{intern.description}</p>
                </div>
              ))}
            </section>
          )}

          {achievements.length > 0 && (
            <section>
              <h3 className="sb2-main-title">Kudos</h3>
              <div className="kudos-grid">
                {achievements.map(ach => (
                  <div key={ach.id} className="kudos-item">
                    <div className="kudos-title">{ach.title}</div>
                    <div className="kudos-desc">{ach.description}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );

  // Template Selection
  switch (template) {
    case 'Engineering Classic':
      return renderEngineeringClassic();
    case 'Engineering Resumes':
      return renderEngineeringModern();
    case 'SB2Nov':
      return renderSB2Nov();
    case 'ModernCV':
      return renderModernCV();
    case 'Classic':
    default:
      return renderClassic();
  }
};

export default ResumePreview;
