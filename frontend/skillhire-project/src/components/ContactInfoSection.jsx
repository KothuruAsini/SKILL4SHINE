import React from 'react';
import { Mail, Phone, MapPin, Linkedin } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const ContactInfoSection = ({ formData, onChange, editing }) => (
  <ProfileSectionCard icon={<Mail className="w-8 h-8 text-white" />} title="Contact Information">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Official Email</label>
        <input
          type="email"
          value={formData.email || ''}
          onChange={e => onChange({ ...formData, email: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
        <input
          type="tel"
          value={formData.phone || ''}
          onChange={e => onChange({ ...formData, phone: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Office Address</label>
        <input
          type="text"
          value={formData.address || ''}
          onChange={e => onChange({ ...formData, address: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">LinkedIn Profile</label>
        <input
          type="url"
          value={formData.linkedin || ''}
          onChange={e => onChange({ ...formData, linkedin: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
    </div>
  </ProfileSectionCard>
);

export default ContactInfoSection;
