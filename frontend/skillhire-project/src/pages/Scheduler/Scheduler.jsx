import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Bell, Clock, Briefcase, Trash2, Play, Calendar as CalendarIcon, MapPin, Search } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const TOP_COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Apple",
  "Meta",
  "Netflix",
  "NVIDIA",
  "Adobe",
  "Salesforce",
  "Oracle",
  "IBM",
  "Intel",
  "Cisco",
  "Uber",
  "Airbnb",
  "Spotify",
  "LinkedIn",
  "Stripe",
  "PayPal",
  "Atlassian",
  "Shopify",
  "SAP",
  "ServiceNow",
  "Snowflake",
  "Databricks",
  "Dropbox",
  "Zoom",
  "Tesla",
  "Samsung",
  "Accenture",
  "TCS",
  "Infosys",
  "Wipro",
  "Cognizant",
  "Capgemini",
  "Deloitte",
  "EY",
  "HCL",
  "PwC",
  "Goldman Sachs"
];

const Scheduler = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [newInterview, setNewInterview] = useState({
    company: "",
    customCompany: "",
    type: "Technical",
    date: "",
    time: ""
  });

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const API_BASE = window.__API_BASE__ || "http://localhost:8000";

  const mapInterviewTypeToApi = (type) => {
    if (type === "Technical") return "technical";
    if (type === "Behavioral") return "behavioral";
    if (type === "HR") return "communication";
    return "system_design";
  };

  const mapInterviewTypeFromApi = (type) => {
    if (type === "technical") return "Technical";
    if (type === "behavioral") return "Behavioral";
    if (type === "communication") return "HR";
    return "Case Study";
  };

  const mapScheduleFromApi = (item) => ({
    id: item.id,
    company: item.title || item.jobRole || "None",
    type: mapInterviewTypeFromApi(item.interviewType),
    date: item.scheduledDate,
    time: item.scheduledTime,
    status: item.status === "scheduled" ? "upcoming" : item.status,
    rawStatus: item.status,
  });

  useEffect(() => {
    const loadInterviews = async () => {
      if (!user?.username) return;

      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE}/auth/api/scheduler/list/?username=${encodeURIComponent(user.username)}`
        );

        if (!response.ok) {
          throw new Error("Failed to load scheduled interviews");
        }

        const data = await response.json();
        const rows = Array.isArray(data?.scheduledInterviews) ? data.scheduledInterviews : [];
        setInterviews(rows.map(mapScheduleFromApi));
      } catch (err) {
        setError(err?.message || "Unable to load interviews.");
      } finally {
        setLoading(false);
      }
    };

    loadInterviews();
  }, [API_BASE, user?.username]);

  const handleAdd = async () => {
    if (!newInterview.date || !user?.username) return;

    const resolvedCompany =
      newInterview.company === "__other__"
        ? newInterview.customCompany.trim() || "None"
        : newInterview.company || "None";

    try {
      setLoading(true);
      setError("");
      const payload = {
        username: user.username,
        title: resolvedCompany,
        interviewType: mapInterviewTypeToApi(newInterview.type),
        difficulty: "intermediate",
        jobRole: "Software Engineer",
        domain: "",
        scheduledDate: newInterview.date,
        scheduledTime: newInterview.time || "10:00",
        durationMinutes: 30,
        reminderEnabled: true,
        reminderMinutesBefore: 15,
        description: "",
        notes: ""
      };

      const response = await fetch(`${API_BASE}/auth/api/scheduler/create/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Failed to create interview schedule");
      }

      const created = mapScheduleFromApi(data.scheduledInterview);
      setInterviews((prev) => [created, ...prev]);
      setShowAdd(false);
      setNewInterview({ company: "", customCompany: "", type: "Technical", date: "", time: "" });
    } catch (err) {
      setError(err?.message || "Unable to schedule interview.");
    } finally {
      setLoading(false);
    }
  };

  const removeInterview = async (id) => {
    if (!user?.username) return;
    try {
      const response = await fetch(
        `${API_BASE}/auth/api/scheduler/${id}/delete/?username=${encodeURIComponent(user.username)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Failed to delete interview");
      }
      setInterviews((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err?.message || "Unable to delete interview.");
    }
  };

  const handlePractice = async (item) => {
    if (!user?.username) return;
    try {
      const checkResponse = await fetch(
        `${API_BASE}/auth/api/scheduler/${item.id}/start-check/?username=${encodeURIComponent(user.username)}`
      );
      const checkData = await checkResponse.json();

      if (!checkResponse.ok || !checkData?.success || !checkData?.eligible) {
        throw new Error(checkData?.error || "Practice can only be started on scheduled day.");
      }

      const rulesList = Array.isArray(checkData?.rules) ? checkData.rules : [];
      const rulesText = rulesList.length
        ? rulesList.map((rule, index) => `${index + 1}. ${rule}`).join("\n")
        : "1. English only\n2. Proctored session\n3. Start only on scheduled day";

      const confirmed = window.confirm(
        `Read and accept before starting:\n\n${rulesText}\n\nClick OK to start interview in English.`
      );

      if (!confirmed) {
        return;
      }

      const response = await fetch(`${API_BASE}/auth/api/scheduler/${item.id}/start/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          mode: "free",
          language: "english",
          proctored: true
        })
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Practice can only be started on scheduled day.");
      }

      navigate("/interview-session", {
        state: {
          interviewId: data.interviewId,
          scheduledInterviewId: item.id,
          interviewType: data.interviewType || mapInterviewTypeToApi(item.type),
          difficulty: data.difficulty || "intermediate",
          jobRole: data.jobRole || "Software Engineer",
          duration: data.durationMinutes || 30,
          username: user.username,
          subscriptionMode: "free"
        }
      });
    } catch (err) {
      alert(err?.message || "Practice can only be started on scheduled day.");
    }
  };

  const filteredInterviews = interviews.filter((i) =>
    i.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className="p-6 md:p-10 space-y-8"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Your Interview Timeline</h3>
              <p className="text-slate-500 font-medium">Synced and protected by PrepAI cloud encryption.</p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Search companies..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                onClick={() => setShowAdd(true)}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 font-bold active:scale-95 whitespace-nowrap"
              >
                <Plus size={20} />
                Schedule
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3 text-sm font-medium">
              {error}
            </div>
          )}

          {showAdd && (
            <div className="bg-white p-8 rounded-3xl border border-indigo-100 shadow-xl shadow-indigo-100/20 space-y-6 scale-in">
              <div className="flex items-center justify-between">
                <h4 className="text-xl font-bold text-slate-800">Schedule Round</h4>
                <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                  <CalendarIcon size={20} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Company</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all"
                    value={newInterview.company}
                    onChange={(e) => setNewInterview({ ...newInterview, company: e.target.value })}
                  >
                    <option value="">None</option>
                    {TOP_COMPANIES.map((company) => (
                      <option key={company} value={company}>
                        {company}
                      </option>
                    ))}
                    <option value="__other__">Other (Enter manually)</option>
                  </select>
                  {newInterview.company === "__other__" && (
                    <input
                      type="text"
                      placeholder="Enter company name"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all"
                      value={newInterview.customCompany}
                      onChange={(e) => setNewInterview({ ...newInterview, customCompany: e.target.value })}
                    />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Type</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all appearance-none"
                    value={newInterview.type}
                    onChange={(e) => setNewInterview({ ...newInterview, type: e.target.value })}
                  >
                    {["Technical", "HR", "Behavioral", "Case Study"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Date</label>
                  <input
                    type="date"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all"
                    value={newInterview.date}
                    onChange={(e) => setNewInterview({ ...newInterview, date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Time</label>
                  <input
                    type="time"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all"
                    value={newInterview.time}
                    onChange={(e) => setNewInterview({ ...newInterview, time: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  onClick={handleAdd}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
                >
                  Confirm Slot
                </button>
                <button
                  onClick={() => setShowAdd(false)}
                  className="text-slate-500 px-8 py-3 rounded-2xl font-bold hover:bg-slate-100 transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {loading && interviews.length === 0 ? (
            <div className="py-20 text-center text-slate-500 font-semibold">Loading interviews...</div>
          ) : filteredInterviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredInterviews.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-500 relative group flex flex-col h-full scale-in"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="absolute top-4 right-4 z-10">
                    <button
                      onClick={() => removeInterview(item.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${
                        item.type === "Technical"
                          ? "bg-blue-600 text-white"
                          : item.type === "HR"
                          ? "bg-violet-600 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      <Briefcase size={24} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-xl tracking-tight">{item.company}</h4>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                            item.type === "Technical"
                              ? "bg-blue-50 text-blue-600"
                              : item.type === "HR"
                              ? "bg-violet-50 text-violet-600"
                              : "bg-amber-50 text-amber-600"
                          }`}
                        >
                          {item.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 text-sm text-slate-600 flex-1">
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                      <Clock size={18} className="text-indigo-600" />
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                          Schedule
                        </p>
                        <p className="font-bold text-slate-800">
                          {item.date} <span className="text-slate-400 font-medium">at</span> {item.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                      <MapPin size={18} className="text-indigo-600" />
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                          Mode
                        </p>
                        <p className="font-bold text-slate-800">Remote / Video Call</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          item.status === "upcoming" ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                        }`}
                      ></div>
                      <span
                        className={`text-[10px] font-black uppercase tracking-[0.1em] ${
                          item.status === "upcoming" ? "text-emerald-600" : "text-slate-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <button
                      onClick={() => handlePractice(item)}
                      className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2 group/btn active:scale-95"
                    >
                      <Play size={14} className="fill-current" />
                      Practice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center scale-in">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-100">
                <CalendarIcon size={40} className="text-indigo-200" />
              </div>
              <h4 className="text-slate-800 font-extrabold text-xl mb-2">No interviews scheduled</h4>
              <p className="text-slate-400 max-w-xs mx-auto">
                Click "Schedule" to add your upcoming career opportunities.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Scheduler;
