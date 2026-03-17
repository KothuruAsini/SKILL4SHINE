import React, { useMemo, useState, useEffect } from "react";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { X } from "lucide-react";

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

const AnalyticsModal = ({ isOpen, onClose, user }) => {
  const [performance, setPerformance] = useState([]);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        if (user?.username) {
          const response = await fetch(
            `http://localhost:8000/auth/api/interview-score/daily-performance/?username=${encodeURIComponent(user.username)}`
          );

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.daily_performance) {
              const transformedData = data.daily_performance.map(item => ({
                date: item.fullDate,
                score: item.score,
                isoDate: item.isoDate,
                attempts: item.attempts
              }));
              setPerformance(transformedData);
              return;
            }
          }
        }
      } catch (err) {
        console.warn("Backend fetch failed, falling back to localStorage:", err);
      }

      const stored = localStorage.getItem("prep_ai_performance");
      const data = stored ? JSON.parse(stored) : [
        { date: "Jan 15", score: 65 },
        { date: "Jan 22", score: 72 },
        { date: "Jan 29", score: 78 },
        { date: "Feb 5", score: 82 },
        { date: "Feb 12", score: 85 }
      ];
      setPerformance(data);
    };

    if (isOpen) {
      fetchAnalyticsData();
    }
  }, [isOpen, user]);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Daily Performance</h2>
            <p className="text-slate-500 font-medium text-sm">Your interview score trends</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl transition-all"
          >
            <X size={24} className="text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h4 className="text-xl font-black text-slate-900 tracking-tight">Daily Performance vs Score</h4>
              <p className="text-sm text-slate-500 font-medium">Day-wise interview score trend from your recent sessions.</p>
            </div>
            <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-black">
              7-Day Avg: {chartAverage}%
            </div>
          </div>

          {/* Bar Chart */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-2xl border border-slate-200">
            <div className="h-80">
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

          {/* Footer */}
          <div className="pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 font-medium">
              Last updated: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
        </div>

        {/* Close Button */}
        <div className="sticky bottom-0 bg-white border-t border-slate-200 px-8 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsModal;
