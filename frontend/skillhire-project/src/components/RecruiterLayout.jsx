import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const RecruiterLayout = ({ children, user, onLogout }) => {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  return (
    <div className="dashboard recruiter-layout h-screen bg-slate-50 flex w-full overflow-hidden">
      <Sidebar user={user} onLogout={onLogout} onExpandChange={setSidebarExpanded} />

      <main className="content recruiter-layout-content flex-1 flex flex-col min-w-0 h-screen overflow-x-hidden bg-slate-50 pt-14 box-border">
        <Topbar
          username={user?.name || user?.username || 'Recruiter'}
          onLogout={onLogout}
          user={user}
          sidebarExpanded={sidebarExpanded}
        />

        <div className="dashboard-body recruiter-layout-body h-[calc(100vh-56px)] overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-6 md:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default RecruiterLayout;

