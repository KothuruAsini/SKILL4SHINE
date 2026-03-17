import React from "react";
import { Search, Bell, HelpCircle, Command } from "lucide-react";

const Topbar = ({ username, avatar }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 h-24 px-6 md:px-10 flex items-center justify-between">
      <div className="flex items-center gap-6 flex-1">
        <div className="relative max-w-lg w-full hidden md:block group">
          <div className="absolute inset-0 bg-indigo-500/5 rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none"></div>
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
            size={18}
          />
          <input
            type="text"
            placeholder="Search curricula, projects, or peers..."
            className="w-full pl-12 pr-12 py-3.5 bg-slate-100/50 border border-transparent rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-100 transition-all text-sm outline-none font-medium"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2 py-1 bg-slate-200/50 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-tighter border border-slate-200/50">
            <Command size={10} /> K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="flex items-center gap-1 md:gap-2">
          <button className="p-3 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 rounded-2xl transition-all relative group">
            <Bell size={20} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 border-2 border-white rounded-full group-hover:scale-125 transition-transform"></span>
          </button>
          <button className="hidden sm:flex p-3 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 rounded-2xl transition-all">
            <HelpCircle size={20} />
          </button>
        </div>

        <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>

        <button className="flex items-center gap-4 pl-2 group p-1.5 pr-4 rounded-2xl hover:bg-slate-50 transition-all">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-slate-900 leading-none mb-1 group-hover:text-indigo-600 transition-colors">
              {username}
            </p>
            <p className="text-[10px] text-emerald-600 uppercase tracking-widest font-black flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              PRO Plan
            </p>
          </div>
          <div className="relative">
            <img
              src={avatar || "https://picsum.photos/id/10/40/40"}
              className="w-11 h-11 rounded-2xl object-cover ring-2 ring-indigo-100 ring-offset-2 group-hover:ring-indigo-500 transition-all shadow-md"
              alt="Profile"
            />
            <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 bg-indigo-600 border-2 border-white rounded-lg flex items-center justify-center">
              <span className="w-1 h-1 bg-white rounded-full"></span>
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
