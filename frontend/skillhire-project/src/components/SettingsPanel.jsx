import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Building, DollarSign, Users, Shield, Save, Bell } from 'lucide-react';

const SettingsPanel = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [companyData, setCompanyData] = useState({
    name: 'TechCorp Inc.',
    industry: 'Technology',
    size: '201-500',
    location: 'San Francisco, CA',
    description: 'Leading software company focused on innovative solutions.',
  });
  const [profileData, setProfileData] = useState({
    position: 'Senior Technical Recruiter',
    experience: 8,
    budget: '$500K',
    maxPositions: 15,
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'company', label: 'Company', icon: Building },
    { id: 'hiring', label: 'Hiring Preferences', icon: DollarSign },
    { id: 'team', label: 'Team Members', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const saveSettings = () => {
    // Save logic
    alert('Settings saved successfully!');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Settings</h2>
        <p className="text-gray-600 dark:text-gray-400">Manage your recruiter account and preferences</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-8">
        {activeTab === 'profile' && (
          <ProfileSettings 
            data={profileData} 
            onChange={setProfileData} 
          />
        )}
        {activeTab === 'company' && (
          <CompanySettings 
            data={companyData} 
            onChange={setCompanyData} 
          />
        )}
        {activeTab === 'hiring' && <HiringPreferences />}
        {activeTab === 'team' && <TeamMembers />}
        {activeTab === 'notifications' && <NotificationSettings />}
        {activeTab === 'security' && <SecuritySettings />}
      </div>

      {/* Save Button */}
      <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pt-8 pb-6">
        <button 
          onClick={saveSettings}
          className="w-full lg:w-auto bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center space-x-3 mx-auto lg:ml-0"
        >
          <Save size={20} />
          <span>Save All Changes</span>
        </button>
      </div>
    </div>
  );
};

const ProfileSettings = ({ data, onChange }) => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center">
      <User className="w-8 h-8 mr-3 text-blue-600" />
      Recruiter Profile
    </h3>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Position</label>
        <input 
          type="text" 
          value={data.position}
          onChange={(e) => onChange({...data, position: e.target.value})}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
        />
      </div>
      
      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Years of Experience</label>
        <input 
          type="number" 
          value={data.experience}
          onChange={(e) => onChange({...data, experience: parseInt(e.target.value) || 0})}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Bio</label>
        <textarea
          rows={4}
          placeholder="Tell us about your recruiting experience..."
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm resize-vertical"
        />
      </div>
    </div>
  </div>
);

const CompanySettings = ({ data, onChange }) => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center">
      <Building className="w-8 h-8 mr-3 text-green-600" />
      Company Information
    </h3>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Company Name</label>
        <input 
          type="text" 
          value={data.name}
          onChange={(e) => onChange({...data, name: e.target.value})}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
        />
      </div>
      
      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Industry</label>
        <select 
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
        >
          <option>Technology</option>
          <option>Finance</option>
          <option>Healthcare</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Location</label>
        <input 
          type="text" 
          value={data.location}
          onChange={(e) => onChange({...data, location: e.target.value})}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Company Size</label>
        <select 
          value={data.size}
          onChange={(e) => onChange({...data, size: e.target.value})}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
        >
          <option value="1-10">1-10 employees</option>
          <option value="11-50">11-50 employees</option>
          <option value="51-200">51-200 employees</option>
          <option value="201-500">201-500 employees</option>
          <option value="500+">500+ employees</option>
        </select>
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Company Description</label>
        <textarea
          rows={4}
          value={data.description}
          onChange={(e) => onChange({...data, description: e.target.value})}
          placeholder="Describe your company culture and what makes it great..."
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm resize-vertical"
        />
      </div>
    </div>
  </div>
);

const HiringPreferences = () => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Hiring Preferences</h3>
    <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
      Coming soon - set preferred skills, experience levels, and salary ranges
    </p>
  </div>
);

const TeamMembers = () => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Team Members</h3>
    <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
      Coming soon - manage team access and permissions
    </p>
  </div>
);

const NotificationSettings = () => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Notification Settings</h3>
    <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
      Coming soon - customize email and in-app notifications
    </p>
  </div>
);

const SecuritySettings = () => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Security Settings</h3>
    <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
      Coming soon - manage account security and API keys
    </p>
  </div>
);

export default SettingsPanel;

