import React, { useMemo, useState, useEffect } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { TrendingUp, Target, Award, Zap, Activity, BarChart as ChartIcon, BrainCircuit, Lightbulb, AlertTriangle } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const SCORE_BANDS = {
  excellent: "#4f46e5",
  good: "#0891b2",
  average: "#f59e0b",
  needsWork: "#f43f5e"
};

const getScoreBand = (score) => {
  if (score >= 85) return { label: "Excellent", color: SCORE_BANDS.excellent };
  if (score >= 70) return { label: "Good", color: SCORE_BANDS.good };
  if (score >= 55) return { label: "Average", color: SCORE_BANDS.average };
  return { label: "Needs Work", color: SCORE_BANDS.needsWork };
};

const Analytics = ({ onLogout, user }) => {
  const [performance, setPerformance] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        // First try to fetch from backend API
        if (user?.username) {
          const response = await fetch(
            `http://localhost:8000/auth/api/interview-score/daily-performance/?username=${encodeURIComponent(user.username)}`
          );
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.daily_performance) {
              // Transform backend data to match component expectations
              const transformedData = data.daily_performance.map(item => ({
                date: item.fullDate,
                score: item.score,
                isoDate: item.isoDate,
                attempts: item.attempts
              }));
              setPerformance(transformedData);
              setLoadingInsights(true);
              setTimeout(() => {
                setAiInsights({
                  strengths: ["Problem-solving approach", "Code clarity", "Time management"],
                  weaknesses: ["System design depth", "Edge case handling", "Communication clarity"]
                });
                setLoadingInsights(false);
              }, 1500);
              return;
            }
          }
        }
      } catch (err) {
        console.warn("Backend fetch failed, falling back to localStorage:", err);
      }

      // Fallback to localStorage
      const stored = localStorage.getItem("prep_ai_performance");
      const data = stored ? JSON.parse(stored) : [
        { date: "Jan 15", score: 65 },
        { date: "Jan 22", score: 72 },
        { date: "Jan 29", score: 78 },
        { date: "Feb 5", score: 82 },
        { date: "Feb 12", score: 85 }
      ];
      setPerformance(data);

      // Trigger AI analysis
      if (data.length > 0) {
        setLoadingInsights(true);
        setTimeout(() => {
          setAiInsights({
            strengths: ["Problem-solving approach", "Code clarity", "Time management"],
            weaknesses: ["System design depth", "Edge case handling", "Communication clarity"]
          });
          setLoadingInsights(false);
        }, 1500);
      }
    };

    fetchAnalyticsData();
  }, [user]);

  const stats = useMemo(() => {
    const avg = performance.length
      ? Math.round(performance.reduce((acc, curr) => acc + curr.score, 0) / performance.length)
      : 0;
    return [
      { label: "Overall Perf", value: `${avg}%`, icon: Target, color: "text-indigo-600", bg: "bg-indigo-50", trend: "+4.2%" },
      { label: "Consistency", value: "82%", icon: Zap, color: "text-amber-600", bg: "bg-amber-50", trend: "+1.5%" },
      { label: "Practices", value: performance.length.toString(), icon: Award, color: "text-emerald-600", bg: "bg-emerald-50", trend: "Total" },
      { label: "Readiness", value: "74%", icon: TrendingUp, color: "text-rose-600", bg: "bg-rose-50", trend: "+12%" }
    ];
  }, [performance]);

  const dailyPerformance = useMemo(() => {
    if (!performance.length) return [];

    const grouped = performance.reduce((accumulator, item, index) => {
      const rawDate = item?.date;
      const parsedDate = new Date(rawDate);
      const fallbackDate = new Date();
      fallbackDate.setDate(fallbackDate.getDate() - (performance.length - index - 1));

      const safeDate = Number.isNaN(parsedDate.getTime())
        ? fallbackDate
        : parsedDate;

      const key = safeDate.toLocaleDateString("en-CA");
      const score = Number(item?.score) || 0;

      if (!accumulator[key]) {
        accumulator[key] = {
          isoDate: key,
          day: safeDate.toLocaleDateString("en-US", { weekday: "short" }),
          fullDate: safeDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          totalScore: 0,
          attempts: 0
        };
      }

      accumulator[key].totalScore += score;
      accumulator[key].attempts += 1;

      return accumulator;
    }, {});

    return Object.values(grouped)
      .sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate))
      .slice(-7)
      .map((entry) => {
        const score = Math.round(entry.totalScore / entry.attempts);
        const band = getScoreBand(score);

        return {
          day: entry.day,
          fullDate: entry.fullDate,
          score,
          attempts: entry.attempts,
          performanceLabel: band.label,
          barColor: band.color
        };
      });
  }, [performance]);

  const chartAverage = useMemo(() => {
    if (!dailyPerformance.length) return 0;
    return Math.round(
      dailyPerformance.reduce((sum, point) => sum + point.score, 0) / dailyPerformance.length
    );
  }, [dailyPerformance]);

  const DailyScoreTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;

    const item = payload[0].payload;
    return (
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xl">
        <p className="text-xs font-black tracking-wider text-slate-500 uppercase">{item.fullDate}</p>
        <p className="text-xl font-black text-slate-900 leading-tight mt-1">{item.score}%</p>
        <p className="text-xs font-bold text-indigo-600 mt-1">{item.performanceLabel} Performance</p>
        <p className="text-[11px] font-semibold text-slate-400 mt-1">
          {item.attempts} attempt{item.attempts > 1 ? "s" : ""}
        </p>
      </div>
    );
  };

  const skillGaps = [
    { subject: "Data Structures", score: 85 },
    { subject: "Algorithms", score: 78 },
    { subject: "System Design", score: 65 },
    { subject: "Behavioral", score: 90 },
    { subject: "Coding Speed", score: 72 },
    { subject: "Problem Solving", score: 88 }
  ];

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div className="p-6 md:p-10 space-y-10 slide-up">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Performance Analytics</h3>
              <p className="text-slate-500 font-medium italic">Data-driven insights into your interview readiness.</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl transition-all scale-in"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                    <stat.icon size={20} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
                    {stat.trend}
                  </span>
                </div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-8">
              <div>
                <h4 className="text-xl font-black text-slate-900 tracking-tight">Daily Performance vs Score</h4>
                <p className="text-sm text-slate-500 font-medium">Day-wise interview score trend from your recent sessions.</p>
              </div>
              <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-black">
                7-Day Avg: {chartAverage}%
              </div>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyPerformance} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }}
                  />
                  <Tooltip cursor={{ fill: "rgba(79,70,229,0.06)" }} content={<DailyScoreTooltip />} />
                  <Bar dataKey="score" radius={[10, 10, 4, 4]} maxBarSize={58}>
                    {dailyPerformance.map((entry, index) => (
                      <Cell key={`${entry.fullDate}-${index}`} fill={entry.barColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Intelligence Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-900 text-white p-8 rounded-[2rem] border border-slate-800 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
                <BrainCircuit size={80} />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="bg-indigo-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-[0.2em]">
                    Gemini 3 Pro Insights
                  </span>
                  <h4 className="text-xl font-bold">Strengths & Weaknesses</h4>
                </div>

                {loadingInsights ? (
                  <div className="py-12 flex justify-center items-center gap-3 text-slate-400 font-bold uppercase tracking-widest text-xs">
                    <Activity size={20} className="animate-spin" />
                    Analyzing Performance...
                  </div>
                ) : aiInsights ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                    <div className="space-y-4">
                      <h5 className="flex items-center gap-2 text-emerald-400 text-xs font-black uppercase tracking-widest">
                        <Lightbulb size={16} /> Key Strengths
                      </h5>
                      <ul className="space-y-3">
                        {aiInsights.strengths.map((s, i) => (
                          <li key={i} className="text-sm text-slate-300 flex items-start gap-3">
                            <span className="text-emerald-500 font-bold">•</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-4">
                      <h5 className="flex items-center gap-2 text-rose-400 text-xs font-black uppercase tracking-widest">
                        <AlertTriangle size={16} /> Growth Areas
                      </h5>
                      <ul className="space-y-3">
                        {aiInsights.weaknesses.map((w, i) => (
                          <li key={i} className="text-sm text-slate-300 flex items-start gap-3">
                            <span className="text-rose-500 font-bold">•</span> {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="py-12 text-slate-500 italic text-center text-sm">
                    No practice data available for analysis yet.
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <ChartIcon size={20} />
                </div>
                <h4 className="text-xl font-black text-slate-900 tracking-tight">Progress Over Time</h4>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performance}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "20px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                        padding: "12px"
                      }}
                      itemStyle={{ fontWeight: 800, color: "#4f46e5" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorScore)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Radar Section */}
          <div className="bg-white p-10 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col items-center">
            <h4 className="text-xl font-black text-slate-900 mb-8 self-start">Topic Mastery Distribution</h4>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillGaps}>
                  <PolarGrid stroke="#f1f5f9" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: "#64748b", fontSize: 11, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} hide />
                  <Radar
                    name="Skills"
                    dataKey="score"
                    stroke="#4f46e5"
                    fill="#4f46e5"
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
