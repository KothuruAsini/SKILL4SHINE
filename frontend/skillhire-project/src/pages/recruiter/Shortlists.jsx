import React from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import CandidateShortlistPanel from '../../components/CandidateShortlistPanel';

const Shortlists = ({ user, onLogout }) => (
  <div className="dashboard">
    <Sidebar user={user} onLogout={onLogout} />
    <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
      <Topbar user={user} onLogout={onLogout} />
      <div className="p-8">
        {/* Make the shortlist panel scrollable with a max height */}
        <div className="max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          <CandidateShortlistPanel />
        </div>
      </div>
    </main>
  </div>
);

export default Shortlists;
