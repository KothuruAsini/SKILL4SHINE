import React from 'react';

const DashStatsCard = ({ label, value, icon, color }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 leading-none mt-1">{value}</p>
      </div>
    </div>
  );
};

export default DashStatsCard;
