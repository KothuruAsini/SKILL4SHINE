import React from 'react';
import { Users, Briefcase, Mic, Star, TrendingUp, Award } from 'lucide-react';

const StatsCards = ({ stats }) => {
  const cards = [
    {
      value: stats.total_candidates_viewed || 247,
      label: 'Candidates Viewed',
      icon: Users,
      change: '+12%',
      color: 'blue'
    },
    {
      value: stats.shortlisted_candidates || 34,
      label: 'Shortlisted',
      icon: Star,
      change: '+8%',
      color: 'yellow'
    },
    {
      value: stats.active_job_applications || 89,
      label: 'Active Applications',
      icon: Briefcase,
      change: '+23%',
      color: 'green'
    },
    {
      value: stats.interviews_scheduled || 15,
      label: 'Interviews Scheduled',
      icon: Mic,
      change: '-2%',
      color: 'purple'
    },
    {
      value: stats.hires_made || 5,
      label: 'Hires Made',
      icon: TrendingUp,
      change: '+150%',
      color: 'emerald'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {cards.map((card, index) => (
        <div key={index} className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 hover:-translate-y-1">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br rounded-xl group-hover:scale-110 transition-transform duration-300" 
                 style={{ backgroundColor: `var(--color-${card.color})` }}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div className={`text-sm font-medium px-2 py-1 rounded-full ${
              card.change.startsWith('+') 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200' 
                : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200'
            }`}>
              {card.change}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl md:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white group-hover:text-gray-950">
              {card.value.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;

