import React from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatsCards from '../../components/StatsCards';
import AnalyticsCard from '../../components/AnalyticsCard';
import JobApplicationTable from '../../components/JobApplicationTable';

// Example top students (replace with real API data)
const topStudents = [
  { name: 'Amit Sharma', score: 98, skills: ['React', 'Node.js'] },
  { name: 'Priya Verma', score: 95, skills: ['Python', 'Django'] },
  { name: 'Rahul Singh', score: 93, skills: ['Java', 'Spring'] },
];

const topSkills = [
  { skill: 'React', count: 120 },
  { skill: 'Python', count: 110 },
  { skill: 'Java', count: 95 },
  { skill: 'Node.js', count: 80 },
  { skill: 'Django', count: 75 },
];

const stats = [
  { label: 'Students Applied', value: 420 },
  { label: 'Jobs Posted', value: 18 },
  { label: 'Interviews Scheduled', value: 42 },
  { label: 'Shortlisted', value: 67 },
  { label: 'Active Job Openings', value: 7 },
];

const Dashboard = ({ user, onLogout }) => {
  const recruiterName = user?.name || user?.username || "Recruiter";
  return (
    <div className="dashboard">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
        <Topbar user={user} onLogout={onLogout} />
        <div className="p-8 space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-slide-up">
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2">
                Welcome, {recruiterName.split(" ")[0]}! 👋
              </h1>
              <p className="text-slate-500 mt-2 font-medium">
                Your recruiter dashboard is ready to manage candidates and hiring.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                Edit Dashboard
              </button>
            </div>
          </div>

          <StatsCards stats={stats} />

          {/* Analytics Dashboard Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnalyticsCard title="Analytics Dashboard">
              <div className="mb-4 text-gray-700">Hiring trends and candidate insights</div>
              <div className="flex gap-2">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-700 transition">Download Report</button>
                <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md font-semibold hover:bg-gray-300 transition">Schedule Meeting</button>
              </div>
            </AnalyticsCard>
            <AnalyticsCard title="Top Student Performers">
              <ul className="divide-y divide-gray-200">
                {topStudents.map((student, idx) => (
                  <li key={idx} className="py-2 flex flex-col">
                    <span className="font-semibold">{student.name}</span>
                    <span className="text-sm text-gray-500">Score: {student.score} | Skills: {student.skills.join(', ')}</span>
                  </li>
                ))}
              </ul>
            </AnalyticsCard>
            <AnalyticsCard title="Top Skills">
              <ul className="divide-y divide-gray-200">
                {topSkills.map((item, idx) => (
                  <li key={idx} className="py-2 flex justify-between">
                    <span className="font-semibold">{item.skill}</span>
                    <span className="text-sm text-gray-500">{item.count} candidates</span>
                  </li>
                ))}
              </ul>
            </AnalyticsCard>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Job Applications</h2>
            <JobApplicationTable />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
