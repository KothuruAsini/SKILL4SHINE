import React from 'react';
import { Shield, Key, CheckCircle, Settings, Lock } from 'lucide-react';
import ProfileSectionCard from './ProfileSectionCard';

const SecuritySettingsSection = ({ formData, onChange, editing, onChangePassword }) => (
  <ProfileSectionCard icon={<Shield className="w-8 h-8 text-white" />} title="Security Settings">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="flex items-center gap-2">
        <Key size={16} />
        <span className="font-semibold">Password:</span>
        <span className="text-gray-500">********</span>
        <button
          className="text-blue-600 hover:underline ml-2"
          type="button"
          onClick={onChangePassword}
        >
          Change
        </button>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle size={16} className="text-green-500" />
        <span className="font-semibold">Account Verified:</span>
        <span className="text-gray-600">{formData.verified ? 'Yes' : 'No'}</span>
      </div>
      <div className="flex items-center gap-2">
        <Settings size={16} />
        <span className="font-semibold">Notifications:</span>
        <span className="text-gray-600">{formData.notifications ? 'Enabled' : 'Disabled'}</span>
      </div>
    </div>
  </ProfileSectionCard>
);

export default SecuritySettingsSection;
