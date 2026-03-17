import React from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import CandidateDatabaseTable from '../../components/CandidateDatabaseTable';

const Candidates = ({ user, onLogout }) => (
  <div className="dashboard">
    <Sidebar user={user} onLogout={onLogout} />
    <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
      <Topbar user={user} onLogout={onLogout} />
      <div className="p-8">
        <CandidateDatabaseTable />
      </div>
    </main>
  </div>
);

export default Candidates;
