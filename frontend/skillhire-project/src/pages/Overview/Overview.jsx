import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, BookOpen, BarChart3, ChevronRight, Sparkles, Map, Target, Zap, Clock } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const RECENT_ACTIVITY_KEY = "prep_recent_activity";

const Overview = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ upcoming: 0, questions: 16, avgScore: 76 });
  const [recentActivity, setRecentActivity] = useState(null);
  const [nextInterview, setNextInterview] = useState(null);
  const API_BASE = window.__API_BASE__ || "http://localhost:8000";

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const cards = [
    {
      id: "scheduler",
      title: "Interview Scheduler",
      description: "Manage rounds and set automated reminders.",
      icon: Calendar,
      color: "bg-indigo-600",
      lightColor: "bg-indigo-50",
      textColor: "text-indigo-600",
      stats: `${stats.upcoming} Upcoming`,
      animation: "slide-up animate-delay-100"
    },
    {
      id: "questions",
      title: "Question Bank",
      description: "1,000+ real tech questions from Top 500 companies.",
      icon: BookOpen,
      color: "bg-violet-600",
      lightColor: "bg-violet-50",
      textColor: "text-violet-600",
      stats: `${stats.questions} Active Questions`,
      animation: "slide-up animate-delay-200"
    },
    {
      id: "roadmap",
      title: "AI Roadmap",
      description: "Dynamic study plans powered by Gemini 3 Flash.",
      icon: Map,
      color: "bg-sky-600",
      lightColor: "bg-sky-50",
      textColor: "text-sky-600",
      stats: "Customized Flow",
      animation: "slide-up animate-delay-300"
    },
    {
      id: "scores",
      title: "Analytics Hub",
      description: "Track growth metrics and focus areas.",
      icon: BarChart3,
      color: "bg-rose-600",
      lightColor: "bg-rose-50",
      textColor: "text-rose-600",
      stats: `${stats.avgScore}% Readiness`,
      animation: "slide-up animate-delay-400"
    }
  ];

  const routeMap = {
    scheduler: "/student/schedule",
    questions: "/student/bank",
    roadmap: "/student/roadmap",
    scores: "/student/analytics"
  };

  useEffect(() => {
    const loadRecentActivity = async () => {
      if (!user?.username) return;

      try {
        const response = await fetch(
          `${API_BASE}/auth/api/recent-activity/?username=${encodeURIComponent(user.username)}`
        );
        const data = await response.json();
        if (response.ok && data?.recentActivity) {
          setRecentActivity({
            label: data.recentActivity.label,
            details: data.recentActivity.details,
            route: data.recentActivity.route,
            updatedAt: data.recentActivity.updatedAt
          });
          return;
        }
      } catch {
      }

      try {
        const saved = localStorage.getItem(RECENT_ACTIVITY_KEY);
        if (saved) {
          setRecentActivity(JSON.parse(saved));
        }
      } catch {
        setRecentActivity(null);
      }
    };

    loadRecentActivity();
  }, [API_BASE, user?.username]);

  useEffect(() => {
    const loadNextInterview = async () => {
      if (!user?.username) return;
      try {
        const response = await fetch(
          `${API_BASE}/auth/api/scheduler/list/?username=${encodeURIComponent(user.username)}&status=all`
        );
        const data = await response.json();
        if (!response.ok || !Array.isArray(data?.scheduledInterviews)) {
          setNextInterview(null);
          return;
        }

        const sorted = data.scheduledInterviews
          .map((item) => ({
            company: item.title || item.jobRole || "None",
            type:
              item.interviewType === "technical"
                ? "Technical"
                : item.interviewType === "behavioral"
                ? "Behavioral"
                : item.interviewType === "communication"
                ? "HR"
                : "Case Study",
            date: item.scheduledDate,
            time: item.scheduledTime,
            status: item.status,
            dateTime: new Date(`${item.scheduledDate}T${item.scheduledTime || "00:00"}`)
          }))
          .filter((item) => !Number.isNaN(item.dateTime.getTime()))
          .sort((a, b) => a.dateTime - b.dateTime);

        const now = new Date();
        const scheduledRows = sorted.filter((item) => item.status === "scheduled");
        const upcomingScheduled = scheduledRows.filter((item) => item.dateTime >= now);
        const upcoming = upcomingScheduled[0] || scheduledRows[0] || null;

        setStats((prev) => ({
          ...prev,
          upcoming: upcomingScheduled.length
        }));
        setNextInterview(upcoming);
      } catch {
        setStats((prev) => ({ ...prev, upcoming: 0 }));
        setNextInterview(null);
      }
    };

    loadNextInterview();
  }, [API_BASE, user?.username]);

  const saveRecentActivity = (label, details, route) => {
    const payload = { label, details, route, updatedAt: new Date().toISOString() };
    localStorage.setItem(RECENT_ACTIVITY_KEY, JSON.stringify(payload));
    setRecentActivity(payload);

    if (user?.username) {
      fetch(`${API_BASE}/auth/api/recent-activity/save/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          label,
          details,
          route
        })
      }).catch(() => {});
    }
  };

  const navigateWithRecent = (route, label, details) => {
    saveRecentActivity(label, details, route);
    navigate(route);
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className="p-6 md:p-10 space-y-10"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          {/* Hero Section */}
          <div className="relative group slide-up">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-3xl blur opacity-15 group-hover:opacity-25 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-white rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between border border-slate-200/60 shadow-xl shadow-indigo-500/5 overflow-hidden">
              <div className="relative z-10 space-y-4 max-w-xl">
                <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 w-fit px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-100">
                  <Sparkles size={14} />
                  Personalized for you
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Master your next <span className="shimmer-text">big interview</span>
                </h1>
                <p className="text-slate-600 text-lg leading-relaxed italic">
                  "Research the company's recent engineering blogs for talking points."
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button 
                    onClick={() => navigateWithRecent("/student/roadmap", "AI Roadmap", "Started roadmap planning")}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
                  >
                    Start Roadmap
                  </button>
                  <button 
                    onClick={() => navigateWithRecent("/student/schedule", "Interview Scheduler", "Opened interview calendar")}
                    className="bg-slate-100 text-slate-700 px-8 py-3 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-95"
                  >
                    View Calendar
                  </button>
                </div>
              </div>
              <div className="hidden lg:block relative">
                <div className="w-64 h-64 bg-indigo-50 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-48 h-48 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Target size={80} className="text-indigo-400 opacity-60" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card) => (
              <div
                key={card.id}
                onClick={() => {
                  const route = routeMap[card.id];
                  if (route) {
                    navigateWithRecent(route, card.title, `Opened ${card.title}`);
                  }
                }}
                className={`group cursor-pointer bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full overflow-hidden relative ${card.animation}`}
              >
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-slate-50 rounded-full scale-0 group-hover:scale-100 transition-transform duration-700 ease-out z-0"></div>

                <div className="relative z-10">
                  <div className={`${card.lightColor} ${card.textColor} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-sm`}>
                    <card.icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1">
                    {card.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className={`text-xs font-bold ${card.textColor} bg-opacity-10 px-2 py-1 rounded-md`}>
                      {card.stats}
                    </span>
                    <div className={`${card.color} text-white p-1 rounded-full opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-500`}>
                      <ChevronRight size={16} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Lower Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
            <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm slide-up animate-delay-300">
              <div className="flex items-center justify-between mb-8">
                <h4 className="text-xl font-bold text-slate-800">Your Activity Hub</h4>
                <div className="flex gap-2">
                  <span className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></span>
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
                    Live Sync
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100 group hover:bg-indigo-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-white p-2.5 rounded-xl shadow-sm">
                      <Clock size={20} className="text-indigo-600" />
                    </div>
                    <h5 className="font-bold text-slate-800">Next Interview</h5>
                  </div>
                  <p className="text-2xl font-black text-slate-900 mb-1">{nextInterview?.company || "No interview scheduled now"}</p>
                  <p className="text-xs font-medium text-slate-500">
                    {nextInterview
                      ? `${nextInterview.type || "Interview"} • ${nextInterview.date}${nextInterview.time ? `, ${nextInterview.time}` : ""}`
                      : "Schedule an interview to view details here."}
                  </p>
                </div>

                <div
                  onClick={() => {
                    if (recentActivity?.route) navigate(recentActivity.route);
                  }}
                  className="p-6 rounded-2xl bg-violet-50/50 border border-violet-100 group hover:bg-violet-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-white p-2.5 rounded-xl shadow-sm">
                      <Zap size={20} className="text-violet-600" />
                    </div>
                    <h5 className="font-bold text-slate-800">Recently Used</h5>
                  </div>
                  <p className="text-2xl font-black text-slate-900 mb-1">{recentActivity?.label || "No activity yet"}</p>
                  <p className="text-xs font-medium text-slate-500">
                    {recentActivity?.details || "Use any feature to track it here."}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm slide-up animate-delay-400">
              <h4 className="text-xl font-bold text-slate-800 mb-6">Top Prospects</h4>
              <div className="space-y-4">
                {[
                  {
                    name: "Google",
                    roles: "Software Engineer",
                    logo: "https://www.google.com/favicon.ico",
                    score: 85
                  },
                  {
                    name: "Meta",
                    roles: "Product Design",
                    logo: "https://static.xx.fbcdn.net/rsrc.php/v3/y2/r/yS9YpB86mU7.png",
                    score: 72
                  },
                  {
                    name: "Amazon",
                    roles: "Backend Dev",
                    logo: "https://www.amazon.com/favicon.ico",
                    score: 64
                  }
                ].map((company) => (
                  <div
                    key={company.name}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center p-2 shadow-sm group-hover:rotate-6 transition-transform">
                        <img src={company.logo} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-800 text-sm">{company.name}</h5>
                        <p className="text-[11px] text-slate-500 font-medium">{company.roles}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-indigo-600">{company.score}%</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Match</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-xs hover:border-indigo-200 hover:text-indigo-400 transition-all">
                + Add Company
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Overview;
