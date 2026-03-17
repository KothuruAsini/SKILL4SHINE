import React from "react";
import { Target, Zap, MessageSquare, Code, TrendingUp } from "lucide-react";

const SkillScorePanel = ({ skills }) => {
  const iconMap = {
    "Technical Depth": <Code size={18} />,
    "Soft Skills": <MessageSquare size={18} />,
    "Critical Thinking": <Target size={18} />,
    Interpersonal: <Zap size={18} />
  };

  const avgScore = skills.length
    ? Math.round(skills.reduce((acc, item) => acc + item.score, 0) / skills.length)
    : 0;

  return (
    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200/60 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
        <TrendingUp size={120} strokeWidth={3} />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 relative">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Competency Assessment
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Overall Readiness: <span className="text-indigo-600 font-bold">{avgScore}%</span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              Global Rank
            </p>
            <p className="text-lg font-black text-indigo-600">
              {avgScore > 0 ? "Top 5%" : "N/A"}
            </p>
          </div>
          <button className="bg-indigo-50 text-indigo-700 px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-colors border border-indigo-100/50">
            Detailed Insight Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {skills.map((skill, idx) => (
          <div key={idx} className="group/item">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 text-slate-700 font-bold text-sm">
                <div className="p-1.5 rounded-lg bg-slate-50 text-slate-400 group-hover/item:text-indigo-500 group-hover/item:bg-indigo-50 transition-all">
                  {iconMap[skill.category] || <Target size={18} />}
                </div>
                <span>{skill.category}</span>
              </div>
              <span className="text-sm font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                {skill.score}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full bg-gradient-to-r ${skill.color} transition-all duration-1000 ease-out rounded-full shadow-lg`}
                style={{ width: `${skill.score}%` }}
              >
                <div className="w-full h-full opacity-20 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] animate-[shimmer_2s_infinite]"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillScorePanel;
