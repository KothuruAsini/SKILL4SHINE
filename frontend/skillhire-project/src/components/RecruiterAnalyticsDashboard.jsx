import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { BarChart3, Users, GraduationCap, Award, TrendingUp } from 'lucide-react';
import { recruiterApi } from '../services/recruiterApi';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const RecruiterAnalyticsDashboard = () => {
  const [data, setData] = useState({
    skillDistribution: [],
    performanceByRole: [],
    pipelineConversion: [],
    courseCompletion: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [courseAnalyticsRes, pipelineRes] = await Promise.all([
        recruiterApi.getCourseAnalytics(),
        recruiterApi.getPipeline(),
      ]);

      const topCourses = courseAnalyticsRes?.data?.top_courses || [];
      const pipelineStages = pipelineRes?.data?.stages || [];

      const pipelineCounts = pipelineStages.reduce((acc, item) => {
        const stageName = item?.stage || 'Unknown';
        acc[stageName] = (acc[stageName] || 0) + 1;
        return acc;
      }, {});

      const pipelineConversion = Object.entries(pipelineCounts).map(([stage, count]) => ({
        stage,
        count,
      }));

      setData({
        skillDistribution: topCourses.slice(0, 5).map((course) => ({
          name: course.course__title,
          value: Number(course.avg_progress || 0),
        })),
        performanceByRole: [
          { name: 'Frontend', uv: 85, pv: 78 },
          { name: 'Backend', uv: 82, pv: 75 },
          { name: 'Fullstack', uv: 88, pv: 82 },
        ],
        pipelineConversion: pipelineConversion.length
          ? pipelineConversion
          : [
              { stage: 'Applied', count: 0 },
              { stage: 'Screened', count: 0 },
              { stage: 'Interview', count: 0 },
              { stage: 'Offer', count: 0 },
              { stage: 'Hired', count: 0 },
            ],
        courseCompletion: [
          { month: 'Jan', rate: 45 },
          { month: 'Feb', rate: 52 },
          { month: 'Mar', rate: 60 },
          { month: 'Apr', rate: 58 },
          { month: 'May', rate: 72 },
        ],
      });
    } catch (error) {
      console.error('Analytics load error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-96">
        {Array(6).fill().map((_, i) => (
          <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-2xl h-48" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Hiring trends and candidate insights</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:shadow-md transition-all text-sm font-medium text-gray-700 dark:text-gray-300">
            Download Report
          </button>
          <button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Schedule Meeting
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skill Distribution Pie */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center mb-6">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl mr-4 shadow-lg">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Top Skills</h3>
              <p className="text-gray-600 dark:text-gray-400">Distribution of candidate skills</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.skillDistribution}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {data.skillDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Performance by Role */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center mb-6">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mr-4 shadow-lg">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Role Performance</h3>
              <p className="text-gray-600 dark:text-gray-400">Average interview scores</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.performanceByRole}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="uv" stroke="#8884d8" name="Avg Score" />
              <Line type="monotone" dataKey="pv" stroke="#82ca9d" name="Target" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Pipeline Conversion */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center mb-6">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl mr-4 shadow-lg">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Pipeline Funnel</h3>
              <p className="text-gray-600 dark:text-gray-400">Conversion rates through stages</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={data.pipelineConversion}>
              <defs>
                <linearGradient id="funnelGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="stage" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#3B82F6" fillOpacity={0.8} fill="url(#funnelGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Key Metrics Grid */}
        <div className="space-y-6">
          {/* Course Completion Trend */}
          <div className="bg-gradient-to-br from-orange-500 to-red-600 p-8 rounded-3xl text-white shadow-2xl">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-white/20 rounded-xl mr-3">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Course Completion Rate</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data.courseCompletion}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="#FCD34D" strokeWidth={3} dot={{ fill: '#FBBF24', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
            <p className="mt-4 text-sm opacity-90">+18% improvement last month</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterAnalyticsDashboard;

