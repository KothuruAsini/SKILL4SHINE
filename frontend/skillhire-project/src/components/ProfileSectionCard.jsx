import React from 'react';

const ProfileSectionCard = ({ icon, title, children, className = '' }) => (
  <section className={`bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 mb-8 ${className}`}>
    <div className="flex items-center mb-6">
      <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mr-6 shadow-lg">
        {icon}
      </div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
    </div>
    {children}
  </section>
);

export default ProfileSectionCard;
