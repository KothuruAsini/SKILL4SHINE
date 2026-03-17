import React from "react";
import { FileCheck, Calendar, Flame, AlertCircle, ArrowUpRight, Check } from "lucide-react";

const DashboardGrids = ({ stats }) => {
  const cards = [
    {
      label: "Resume ATS Score",
      value: `${stats.resumeScore}/100`,
      subtext: stats.resumeScore > 80 ? "High compatibility" : "Needs Optimization",
      icon: <FileCheck size={20} strokeWidth={2.5} />,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-100",
      tag: stats.resumeScore > 0 ? "Analyzed" : "Not Scanned",
      tagColor: "bg-indigo-100 text-indigo-700"
    },
    {
      label: "Confirmed Interviews",
      value: stats.interviewsCount.toString().padStart(2, "0"),
      subtext: `Next: ${stats.nextInterview}`,
      icon: <Calendar size={20} strokeWidth={2.5} />,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
      tag: stats.interviewsCount > 0 ? "Active" : "Queued",
      tagColor: "bg-emerald-100 text-emerald-700"
    },
    {
      label: "Daily Study Streak",
      value: `${stats.streakDays} Days`,
      subtext: stats.streakDays > 10 ? "Top 2% of users" : "Start your streak today",
      icon: <Flame size={20} strokeWidth={2.5} />,
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-orange-100",
      tag: stats.streakDays > 10 ? "On Fire" : "Idle",
      tagColor: "bg-orange-100 text-orange-700"
    },
    {
      label: "Focus Areas",
      value: `${stats.weakPoints} Topics`,
      subtext: stats.weakPoints > 0 ? "Needs Urgent Review" : "All topics mastered",
      icon: <AlertCircle size={20} strokeWidth={2.5} />,
      color: "text-rose-600",
      bg: "bg-rose-50",
      border: "border-rose-100",
      tag: stats.weakPoints > 0 ? "Priority" : "Good",
      tagColor: "bg-rose-100 text-rose-700"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((stat, idx) => (
        <div
          key={idx}
          className={`bg-white p-7 rounded-[2rem] border ${stat.border} shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group cursor-pointer relative overflow-hidden`}
        >
          <div
            className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-700 ${stat.bg}`}
          ></div>

          <div className="flex justify-between items-start mb-6">
            <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-500`}>
              {stat.icon}
            </div>
            <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${stat.tagColor}`}>
              {stat.tag}
            </div>
          </div>

          <div>
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              {stat.label}
            </h3>
            <div className="flex items-baseline gap-2 mt-2">
              <p className="text-3xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                {stat.value}
              </p>
              {parseInt(stat.value, 10) > 0 && (
                <div className="p-0.5 bg-emerald-100 text-emerald-600 rounded-full">
                  <Check size={10} strokeWidth={4} />
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">{stat.subtext}</p>
          </div>

          <div className="mt-6 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            <span>Overall progress</span>
            <ArrowUpRight
              size={14}
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardGrids;
