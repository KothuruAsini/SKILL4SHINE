import React, { useState, useEffect } from 'react';
import { recruiterApi } from '../services/recruiterApi';
import StatsCards from './StatsCards';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, TrendingUp, Award, Briefcase } from 'lucide-react';

const DashboardOverview = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await recruiterApi.getDashboardStats();
      setStats(response.data);
      
      // Mock recent activity
      setRecentActivity([
        { time: '2min ago', action: 'John Doe completed interview', type: 'interview' },
        { time: '5min ago', action: 'New application for Senior Developer', type: 'application' },
        { time: '1hr ago', action: 'Jane Smith shortlisted', type: 'shortlist' },
      ]);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Jan', candidates: 40, shortlisted: 24 },
    { name: 'Feb', candidates: 30, shortlisted: 13 },
    { name: 'Mar', candidates: 50, shortlisted: 38 },
    { name: 'Apr', candidates: 45, shortlisted: 29 },
    { name: 'May', candidates: 60, shortlisted: 42 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Quick Stats</h2>
        <StatsCards stats={stats} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Hiring Funnel Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center mb-6">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl mr-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Hiring Funnel</h3>
              <p className="text-gray-500 dark:text-gray-400">Pipeline conversion rates</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="candidates" fill="#3B82F6" name="Candidates" radius={[4, 4, 0, 0]} />
              <Bar dataKey="shortlisted" fill="#10B981" name="Shortlisted" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center mb-6">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-yellow-600 rounded-xl mr-4">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recent Activity</h3>
              <p className="text-gray-500 dark:text-gray-400">Latest updates from your pipeline</p>
            </div>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                  activity.type === 'interview' ? 'bg-green-500' : 
                  activity.type === 'application' ? 'bg-blue-500' : 'bg-orange-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all hover:-translate-y-2">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-white/20 rounded-xl mr-3">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Bulk Import</h3>
              <p className="text-blue-100">Add candidates from CSV</p>
            </div>
          </div>
          <button className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 px-6 py-3 rounded-xl font-semibold transition-all">
            Import CSV
          </button>
        </div>
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all hover:-translate-y-2">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-white/20 rounded-xl mr-3">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Post Job</h3>
              <p className="text-emerald-100">Create new job posting</p>
            </div>
          </div>
          <button className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 px-6 py-3 rounded-xl font-semibold transition-all">
            + New Job
          </button>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-8 rounded-2xl text-white shadow-2xl hover:shadow-3xl transition-all hover:-translate-y-2">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-white/20 rounded-xl mr-3">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Reports</h3>
              <p className="text-purple-100">Download hiring reports</p>
            </div>
          </div>
          <button className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 px-6 py-3 rounded-xl font-semibold transition-all">
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;

