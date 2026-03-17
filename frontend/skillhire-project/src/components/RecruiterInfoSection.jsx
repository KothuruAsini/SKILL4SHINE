import React from 'react';
import { User } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const RecruiterInfoSection = ({ formData, onChange, editing }) => (
  <ProfileSectionCard icon={<User className="w-8 h-8 text-white" />} title="Recruiter Information">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
        <input
          type="text"
          value={formData.full_name || ''}
          onChange={e => onChange({ ...formData, full_name: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Designation</label>
        <input
          type="text"
          value={formData.designation || ''}
          onChange={e => onChange({ ...formData, designation: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Department</label>
        <input
          type="text"
          value={formData.department || ''}
          onChange={e => onChange({ ...formData, department: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience (years)</label>
        <input
          type="number"
          value={formData.experience_years || ''}
          onChange={e => onChange({ ...formData, experience_years: parseInt(e.target.value) })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Recruiter Bio</label>
        <textarea
          value={formData.bio || ''}
          onChange={e => onChange({ ...formData, bio: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white min-h-[80px]"
          disabled={!editing}
        />
      </div>
    </div>
  </ProfileSectionCard>
);

export default RecruiterInfoSection;
