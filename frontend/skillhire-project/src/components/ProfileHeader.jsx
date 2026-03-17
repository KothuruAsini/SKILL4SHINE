import React from 'react';
import { User, Building, Edit, Lock } from 'lucide-react';

const ProfileHeader = ({
  avatarUrl,
  recruiterName,
  recruiterRole,
  companyName,
  location,
  tagline,
  onEditProfile,
  onEditCompany,
  onChangePassword,
  isEditing
}) => (
  <div className="bg-white dark:bg-gray-800 rounded-3xl shadow flex flex-col md:flex-row items-center md:items-end justify-between p-8 gap-6 mb-8">
    <div className="flex items-center gap-6">
      <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-blue-200">
        {avatarUrl ? (
          <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
        ) : (
          <User size={48} className="text-blue-400" />
        )}
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          {recruiterName}
        </h2>
        <div className="text-blue-600 font-semibold">{recruiterRole}</div>
        <div className="text-gray-500 text-sm">{companyName} <span className="mx-1">•</span> {location}</div>
        <div className="text-gray-400 text-xs italic mt-1">{tagline}</div>
      </div>
    </div>
    <div className="flex flex-col md:flex-row gap-2 md:gap-4">
      <button
        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
        onClick={onEditProfile}
        type="button"
      >
        <Edit size={16} /> {isEditing ? 'Cancel' : 'Edit Profile'}
      </button>
      <button
        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded font-semibold hover:bg-gray-300 transition"
        onClick={onEditCompany}
        type="button"
      >
        <Building size={16} /> Update Company Info
      </button>
      <button
        className="flex items-center gap-2 bg-gray-100 text-blue-600 px-4 py-2 rounded font-semibold hover:bg-blue-50 transition"
        onClick={onChangePassword}
        type="button"
      >
        <Lock size={16} /> Change Password
      </button>
    </div>
  </div>
);

export default ProfileHeader;
