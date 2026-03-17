import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, Circle } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const getPracticeLinkForActivity = (activity = "") => {
  const text = activity.toLowerCase();

  if (text.includes("mock interview") || text.includes("mock") || text.includes("interviewer")) {
    return { to: "/student/roadmap/practice", label: "Practice Mock Interview", type: "behavioral", external: false };
  }

  if (text.includes("system design") || text.includes("distributed") || text.includes("scalability")) {
    return { to: "/student/roadmap/practice", label: "Practice System Design", type: "system-design", external: false };
  }

  if (
    text.includes("dsa") ||
    text.includes("leetcode") ||
    text.includes("algorithm") ||
    text.includes("coding") ||
    text.includes("array") ||
    text.includes("graph") ||
    text.includes("tree")
  ) {
    return {
      to: "https://leetcode.com/problemset/algorithms/",
      label: "Practice Coding on LeetCode",
      type: "coding",
      external: true
    };
  }

  if (text.includes("past interview") || text.includes("previous") || text.includes("company question")) {
    return { to: "/student/roadmap/practice", label: "Practice Previous Questions", type: "previous-questions", external: false };
  }

  if (text.includes("behavior") || text.includes("star format") || text.includes("communication")) {
    return { to: "/student/roadmap/practice", label: "Practice Behavioral Round", type: "behavioral", external: false };
  }

  return { to: "/student/roadmap/practice", label: "Practice in Question Bank", type: "general", external: false };
};

const RoadmapDayWise = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const weekNumber = location.state?.weekNumber;
  const weekTitle = location.state?.weekTitle;
  const weekTasks = location.state?.weekTasks || [];
  const dayWiseSchedule = Array.isArray(location.state?.dayWiseSchedule) ? location.state.dayWiseSchedule : [];
  const roadmapMeta = location.state?.roadmapMeta || null;

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/student/roadmap");
  };

  const handlePracticeClick = (activity, day) => {
    const link = getPracticeLinkForActivity(activity);

    if (link.external) {
      window.open(link.to, "_blank", "noopener,noreferrer");
      return;
    }

    navigate(link.to, {
      state: {
        activity,
        day,
        weekNumber,
        weekTitle,
        practiceType: link.type,
        roadmapMeta
      }
    });
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div className="p-6 md:p-10 space-y-6" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-800">Day-wise Roadmap</h3>
                <p className="text-slate-500">
                  {weekNumber ? `Week ${weekNumber}: ${weekTitle || "Preparation Plan"}` : "Select a week from roadmap to view day-wise plan."}
                </p>
              </div>
              <button
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                <ArrowLeft size={16} />
                Go Back
              </button>
            </div>

            {dayWiseSchedule.length > 0 ? (
              <>
                <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4">
                  <h4 className="text-sm font-bold text-indigo-700 uppercase mb-3">Week Focus Tasks</h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {weekTasks.map((task, idx) => (
                      <li key={`week-task-${idx}`} className="text-sm text-slate-700 flex items-start gap-2">
                        <Circle className="w-3.5 h-3.5 text-indigo-400 mt-1" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {dayWiseSchedule.map((dayItem, index) => (
                    <div
                      key={`${dayItem.day}-${index}`}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 slide-up"
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <CalendarDays className="w-4 h-4 text-indigo-500" />
                        <h5 className="text-sm font-extrabold text-indigo-700 uppercase tracking-wide">{dayItem.day}</h5>
                      </div>
                      <ul className="space-y-2">
                        {dayItem.activities.map((activity, activityIndex) => (
                          (() => {
                            const practiceLink = getPracticeLinkForActivity(activity);
                            return (
                          <li
                            key={`${dayItem.day}-activity-${activityIndex}`}
                            className="text-sm text-slate-700 leading-snug bg-slate-50 border border-slate-200 rounded-xl p-3"
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-indigo-500 mt-0.5">•</span>
                              <span className="flex-1">{activity}</span>
                            </div>
                            <div className="mt-2 pl-5">
                              <button
                                type="button"
                                onClick={() => handlePracticeClick(activity, dayItem.day)}
                                className="inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                              >
                                {practiceLink.label}
                              </button>
                            </div>
                          </li>
                            );
                          })()
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-2xl p-4 text-sm font-medium">
                No day-wise roadmap data found. Please go back and click View Day-wise Plan for a week.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default RoadmapDayWise;
