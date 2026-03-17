import React from "react";
import { Sparkles, ArrowRight, CheckCircle2, Circle, Trophy, CalendarDays } from "lucide-react";

const ActivitySuggestionSection = ({ interviewDates, activities }) => {
  const categoriesColors = {
    DSA: "bg-blue-100 text-blue-700",
    Portfolio: "bg-emerald-100 text-emerald-700",
    Design: "bg-purple-100 text-purple-700",
    "Soft Skills": "bg-orange-100 text-orange-700"
  };

  return (
    <div className="space-y-10">
      <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays size={20} className="text-indigo-600" />
            Events Schedule
          </div>
          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full uppercase tracking-[0.2em] font-black border border-indigo-100/50">
            2026
          </span>
        </h3>
        <div className="space-y-6">
          {interviewDates.length > 0 && interviewDates[0] !== "None scheduled" ? (
            interviewDates.map((date, idx) => (
              <div key={idx} className="flex gap-5 group cursor-pointer">
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center group-hover:bg-indigo-600 group-hover:border-indigo-600 group-hover:shadow-lg group-hover:shadow-indigo-600/30 transition-all duration-300">
                    <span className="text-[10px] text-slate-400 group-hover:text-indigo-200 font-bold uppercase leading-none mb-1">
                      {date.split(" ")[1] || "FEB"}
                    </span>
                    <span className="text-xl font-black text-slate-900 group-hover:text-white leading-none">
                      {date.split(" ")[2] || "0"}
                    </span>
                  </div>
                  {idx < interviewDates.length - 1 && <div className="w-[2px] flex-1 bg-slate-100 my-2"></div>}
                </div>
                <div className="pt-1.5 flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                      Mock Interview Session
                    </h4>
                    <span className="text-[9px] font-black uppercase text-indigo-500 tracking-widest">
                      Mock
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">10:30 AM • Video Call</p>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-400 font-bold italic">No upcoming events scheduled.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#0f172a] p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-200 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-6 opacity-20 animate-pulse">
          <Sparkles size={28} className="text-indigo-400" />
        </div>

        <div className="relative z-10">
          <h3 className="text-lg font-black text-white mb-2">AI Prep Sprint</h3>
          <p className="text-xs text-slate-400 mb-8 font-medium">
            Smart tasks generated to boost your metrics.
          </p>

          <div className="space-y-6">
            {activities.length > 0 ? (
              activities.map((item, idx) => {
                const isCompleted = item.completed ?? item.status === "completed";

                return (
                <div key={idx} className="flex items-start gap-4 group/task cursor-pointer">
                  <button className="mt-0.5 text-slate-600 hover:text-emerald-400 transition-all group-hover/task:scale-125">
                    {isCompleted ? (
                      <CheckCircle2 size={20} className="text-emerald-500 shadow-sm shadow-emerald-500/50" />
                    ) : (
                      <Circle size={20} />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest ${
                          categoriesColors[item.category] || "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className="text-[9px] text-slate-500 font-bold">{item.time}</span>
                    </div>
                    <p
                      className={`text-sm font-bold leading-tight transition-all ${
                        isCompleted
                          ? "text-slate-500 line-through"
                          : "text-slate-100 group-hover/task:text-indigo-400"
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })
            ) : (
              <div className="py-10 text-center border-2 border-dashed border-slate-800 rounded-3xl">
                <p className="text-xs text-slate-500 font-bold">No tasks found. Click refresh to generate.</p>
              </div>
            )}
          </div>

          <button className="w-full mt-10 flex items-center justify-center gap-3 py-4 bg-indigo-600 text-white text-sm font-black rounded-[1.2rem] hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-900/40 active:scale-95 group/main">
            Generate Prep Plan
            <ArrowRight size={16} className="group-hover/main:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="absolute bottom-[-100px] right-[-100px] w-64 h-64 border-[30px] border-white/5 rounded-full"></div>
      </div>

      <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-[2.5rem] text-white relative overflow-hidden group shadow-xl shadow-orange-200">
        <Trophy
          size={40}
          className="absolute top-4 right-4 text-white/20 group-hover:rotate-12 group-hover:scale-125 transition-all duration-500"
        />
        <h4 className="text-xl font-black mb-2">Refer & Earn</h4>
        <p className="text-xs text-white/90 mb-8 leading-relaxed font-medium">
          Invite a peer and unlock 5 AI Interview Credits each.
        </p>
        <div className="flex gap-3 relative">
          <input
            type="text"
            readOnly
            value="EDU-F2026"
            className="flex-1 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-5 py-3 text-sm font-bold text-white outline-none"
          />
          <button className="bg-white text-orange-600 px-6 py-3 rounded-2xl text-xs font-black hover:bg-orange-50 transition-all active:scale-90 shadow-lg">
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivitySuggestionSection;
