import "./StudentDashboard.css";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import Footer from "../../components/Footer";
import {
  ActivitySuggestionSection,
  AnalyticsOverview,
  DashboardGrids,
  InterviewActionSection,
  SkillScorePanel
} from "./components";
import { api } from "./backend";

const StudentDashboard = ({ user, onLogout }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const avatar = user?.avatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&h=150&auto=format&fit=crop";

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const data = await api.getDashboardData(user);
        if (mounted) {
          setDashboardData(data);
          setIsLoaded(true);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, []);

  if (!dashboardData) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">
            Initializing Backend...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content min-h-screen bg-slate-50/50 selection:bg-indigo-100 selection:text-indigo-700">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className={`p-4 md:p-10 space-y-10 transition-all duration-1000 custom-scrollbar ${
            isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-slide-up">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold uppercase tracking-widest mb-3">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                Active Learning Session
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Hey, {displayName.split(" ")[0]}! 👋
              </h1>
              <p className="text-slate-500 mt-2 font-medium">
                Your dashboard is{" "}
                {dashboardData.stats.streakDays > 0
                  ? "active"
                  : "ready for your first session"}.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={async () => {
                  setIsLoaded(false);
                  const data = await api.resetData();
                  setDashboardData(data);
                  setIsLoaded(true);
                }}
                className="text-xs font-bold text-rose-500 hover:underline px-4"
              >
                Reset Data (Simulate 0)
              </button>
              <button className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm">
                Edit Dashboard
              </button>
            </div>
          </header>

          <section className="animate-slide-up stagger-1">
            <SkillScorePanel skills={dashboardData.skills} />
          </section>

          <section className="animate-slide-up stagger-2">
            <DashboardGrids stats={dashboardData.stats} />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10 animate-slide-up stagger-3">
              <AnalyticsOverview data={dashboardData.analytics} />
              <InterviewActionSection />
            </div>

            <div className="lg:col-span-1 animate-slide-up stagger-4">
              <ActivitySuggestionSection
                activities={dashboardData.activities}
                interviewDates={dashboardData.interviewDates || []}
              />
            </div>
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default StudentDashboard;
