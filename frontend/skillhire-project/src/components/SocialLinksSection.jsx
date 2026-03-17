import React from 'react';
import { Globe, Linkedin } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const SocialLinksSection = ({ formData, onChange, editing }) => (
  <ProfileSectionCard icon={<Globe className="w-8 h-8 text-white" />} title="Social Links">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">LinkedIn</label>
        <input
          type="url"
          value={formData.linkedin || ''}
          onChange={e => onChange({ ...formData, linkedin: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Website</label>
        <input
          type="url"
          value={formData.website || ''}
          onChange={e => onChange({ ...formData, website: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
    </div>
  </ProfileSectionCard>
);

export default SocialLinksSection;
