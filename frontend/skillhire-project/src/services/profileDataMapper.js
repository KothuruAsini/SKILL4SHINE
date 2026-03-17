/**
 * Data Mapper - Converts between frontend format and backend API format
 * Ensures field names match between frontend and backend
 */

export const dataMapper = {
  // Map frontend work experience to backend format
  mapWorkExperience: (workForm) => ({
    role: workForm.position,  // Frontend uses 'position', backend uses 'role'
    company: workForm.company,
    start_date: workForm.duration ? workForm.duration.split(' - ')[0].trim() : '',
    end_date: workForm.duration ? workForm.duration.split(' - ')[1]?.trim() : '',
    current: workForm.current || false,
    description: workForm.description
  }),

  // Map frontend education to backend format
  mapEducation: (education) => ({
    school: education.school,
    degree: education.degree,
    field: education.field || '',
    start_date: education.startYear || '',
    end_date: education.endYear || '',
    grade: education.grade || '',
    description: education.description || '',
    skills: education.skills || []
  }),

  // Map backend work experience to frontend format
  unmapWorkExperience: (experience) => ({
    id: experience.id,
    company: experience.company,
    position: experience.role,  // Map role back to position
    duration: `${experience.start_date || ''} - ${experience.end_date || ''}`,
    description: experience.description,
    current: experience.current
  }),

  // Map backend education to frontend format
  unmapEducation: (education) => ({
    id: education.id,
    school: education.school,
    degree: education.degree,
    field: education.field,
    startYear: education.start_date,
    endYear: education.end_date,
    grade: education.grade,
    description: education.description,
    skills: education.skills || []
  }),

  // Map skill
  mapSkill: (skillName) => ({
    name: skillName
  })
};

export default dataMapper;
