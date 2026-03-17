import React from 'react';
import { Building } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const CompanyDetailsSection = ({ formData, onChange, editing, onLogoUpload }) => (
  <ProfileSectionCard icon={<Building className="w-8 h-8 text-white" />} title="Company Details">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company Name</label>
        <input
          type="text"
          value={formData.company_name || ''}
          onChange={e => onChange({ ...formData, company_name: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company Logo</label>
        <input
          type="file"
          accept="image/*"
          onChange={onLogoUpload}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
        {formData.company_logo && (
          <img src={formData.company_logo} alt="Company Logo" className="mt-2 w-20 h-20 object-contain rounded-xl border" />
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Industry Type</label>
        <input
          type="text"
          value={formData.industry || ''}
          onChange={e => onChange({ ...formData, industry: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company Size</label>
        <select
          value={formData.company_size || ''}
          onChange={e => onChange({ ...formData, company_size: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        >
          <option value="">Select size</option>
          <option>51-200</option>
          <option>201-500</option>
          <option>500+</option>
        </select>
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
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Headquarters Location</label>
        <input
          type="text"
          value={formData.hq || ''}
          onChange={e => onChange({ ...formData, hq: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company Description</label>
        <textarea
          value={formData.description || ''}
          onChange={e => onChange({ ...formData, description: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white min-h-[80px]"
          disabled={!editing}
        />
      </div>
    </div>
  </ProfileSectionCard>
);

export default CompanyDetailsSection;
