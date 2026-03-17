import React from 'react';
import { Briefcase } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const HiringPreferencesSection = ({ formData, onChange, editing }) => (
  <ProfileSectionCard icon={<Briefcase className="w-8 h-8 text-white" />} title="Hiring Preferences">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preferred Domains</label>
        <input
          type="text"
          value={formData.domains || ''}
          onChange={e => onChange({ ...formData, domains: e.target.value })}
          placeholder="e.g. Software, Data Science, Marketing"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience Levels</label>
        <input
          type="text"
          value={formData.experience_levels || ''}
          onChange={e => onChange({ ...formData, experience_levels: e.target.value })}
          placeholder="e.g. Fresher, 1–3 years, 3–5 years"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preferred Skills</label>
        <input
          type="text"
          value={formData.skills || ''}
          onChange={e => onChange({ ...formData, skills: e.target.value })}
          placeholder="e.g. React, Python, SQL"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interview Formats</label>
        <input
          type="text"
          value={formData.interview_formats || ''}
          onChange={e => onChange({ ...formData, interview_formats: e.target.value })}
          placeholder="e.g. AI interview, live interview, technical assessment"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
    </div>
  </ProfileSectionCard>
);

export default HiringPreferencesSection;
