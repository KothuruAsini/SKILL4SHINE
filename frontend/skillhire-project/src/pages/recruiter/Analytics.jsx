import React from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import RecruiterAnalyticsDashboard from '../../components/RecruiterAnalyticsDashboard';

const Analytics = ({ user, onLogout }) => (
  <div className="dashboard">
    <Sidebar user={user} onLogout={onLogout} />
    <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
      <Topbar user={user} onLogout={onLogout} />
      <div className="p-8">
        <RecruiterAnalyticsDashboard />
      </div>
    </main>
  </div>
);

export default Analytics;
