import React from "react";
import { Play, Calendar, Star, ChevronRight, BrainCircuit } from "lucide-react";

const InterviewActionSection = () => {
  return (
    <div className="bg-slate-900 rounded-[2.5rem] p-1 shadow-2xl shadow-indigo-200 overflow-hidden relative group">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.25),transparent_70%)]"></div>

      <div className="bg-slate-950/50 rounded-[2.4rem] p-8 md:p-12 relative z-10 overflow-hidden">
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px] group-hover:bg-indigo-600/20 transition-all duration-1000"></div>
        <div className="absolute bottom-[-30px] left-[-30px] w-48 h-48 bg-purple-600/10 rounded-full blur-[60px]"></div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
              <BrainCircuit size={14} />
              Gemini 3.5 Turbo Powered
            </div>

            <h2 className="text-4xl md:text-5xl font-black text-white leading-[1.1] mb-6 tracking-tight">
              Elevate your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Interview IQ
              </span>
            </h2>

            <p className="text-slate-400 text-base md:text-lg mb-10 max-w-xl leading-relaxed font-medium">
              Our AI-driven behavioral engine analyzes 50+ data points including tone, posture, and technical precision to ensure you're board-ready.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-5">
              <button className="shimmer-btn text-white px-10 py-4 rounded-2xl font-black text-sm flex items-center gap-3 shadow-[0_10px_30px_rgba(99,102,241,0.4)] hover:scale-105 active:scale-95 transition-all">
                <Play size={18} fill="currentColor" strokeWidth={0} />
                Launch AI Simulation
              </button>
              <button className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold text-sm flex items-center gap-2 border border-slate-700 transition-all group/btn">
                <Calendar size={18} />
                Book Live Session
                <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-8 text-slate-500 border-t border-slate-800/50 pt-8">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <img
                      key={i}
                      src={`https://picsum.photos/id/${i + 20}/32/32`}
                      className="w-8 h-8 rounded-full border-2 border-slate-950"
                      alt="Session avatar"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-widest">1.2k+ Sessions today</span>
              </div>
              <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>
              <div className="flex items-center gap-2">
                <Star size={14} className="text-amber-500 fill-amber-500" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
                  4.9/5 User Rating
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block w-full max-w-sm relative">
            <div className="relative z-10 rounded-[2rem] border border-white/5 bg-white/5 backdrop-blur-3xl p-6 shadow-2xl animate-float">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                </div>
                <div className="h-4 bg-slate-800/50 rounded-lg w-3/4"></div>
                <div className="h-4 bg-slate-800/50 rounded-lg w-full"></div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="h-20 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-bold text-indigo-300">CONFIDENCE</span>
                    <span className="text-lg font-black text-indigo-100">88%</span>
                  </div>
                  <div className="h-20 rounded-xl bg-purple-500/20 border border-purple-500/30 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-bold text-purple-300">PACE</span>
                    <span className="text-lg font-black text-purple-100">120 wpm</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-indigo-500/20 blur-[100px] rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewActionSection;
