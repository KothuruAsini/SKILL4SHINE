import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Circle, Loader2, Sparkles } from "lucide-react";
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
  "Accenture"
];

const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const buildDayWiseSchedule = (tasks = []) => {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return WEEK_DAYS.map((day) => ({
      day,
      activities: ["No tasks available for this day."]
    }));
  }

  return WEEK_DAYS.map((day, dayIndex) => {
    const primaryTask = tasks[dayIndex % tasks.length];
    const secondaryTask = tasks[(dayIndex + 1) % tasks.length];

    const activities = [primaryTask];
    if (secondaryTask && secondaryTask !== primaryTask) {
      activities.push(`Revision: ${secondaryTask}`);
    }
    if (day === "Sunday") {
      activities.push("Weekly review and mock interview reflection.");
    }

    return { day, activities };
  });
};

const extractJsonObject = (text) => {
  if (!text) return null;

  const fencedMatch = text.match(/```json\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1] : text;

  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
};

const parseGeminiError = async (response) => {
  try {
    const data = await response.json();
    return data?.error?.message || `Request failed with status ${response.status}`;
  } catch {
    try {
      const text = await response.text();
      return text || `Request failed with status ${response.status}`;
    } catch {
      return `Request failed with status ${response.status}`;
    }
  }
};

const listGenerateContentModels = async (apiKey) => {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
    {
      method: "GET"
    }
  );

  if (!response.ok) {
    const message = await parseGeminiError(response);
    throw new Error(`Unable to fetch available Gemini models. ${message}`);
  }

  const data = await response.json();
  const models = Array.isArray(data?.models) ? data.models : [];

  return models
    .filter((model) => Array.isArray(model?.supportedGenerationMethods) && model.supportedGenerationMethods.includes("generateContent"))
    .map((model) => model?.name)
    .filter(Boolean);
};

const generateRoadmapWithGemini = async ({ apiKey, prompt }) => {
  const availableModels = await listGenerateContentModels(apiKey);

  if (availableModels.length === 0) {
    throw new Error("No Gemini models with generateContent support were returned for this API key.");
  }

  const preferredOrder = [
    "models/gemini-2.5-flash",
    "models/gemini-2.0-flash",
    "models/gemini-1.5-flash",
    "models/gemini-1.5-pro"
  ];

  const preferredModels = preferredOrder.filter((model) => availableModels.includes(model));
  const remainingModels = availableModels.filter((model) => !preferredModels.includes(model));
  const modelsToTry = [...preferredModels, ...remainingModels];

  let lastError = "";

  for (const model of modelsToTry) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.4
          }
        })
      }
    );

    if (!response.ok) {
      lastError = await parseGeminiError(response);
      continue;
    }

    return await response.json();
  }

  throw new Error(lastError || "Gemini request failed for all available models.");
};

const Roadmap = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [plan, setPlan] = useState(null);
  const [form, setForm] = useState({ company: "", customCompany: "", role: "", weeks: "" });

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/student/overview");
  };

  useEffect(() => {
    const saved = localStorage.getItem("prep_ai_study_plan");
    if (saved) setPlan(JSON.parse(saved));
  }, []);

  const handleViewDayWise = (week, idx) => {
    navigate("/student/roadmap/day-wise", {
      state: {
        weekNumber: week.week || idx + 1,
        weekTitle: week.title,
        weekTasks: week.tasks,
        dayWiseSchedule: buildDayWiseSchedule(week.tasks),
        roadmapMeta: plan?.meta || null
      }
    });
  };

  const handleGenerate = async () => {
    const trimmedCompany = (form.company === "__custom__" ? form.customCompany : form.company).trim();
    const trimmedRole = form.role.trim();

    if (!trimmedCompany || !trimmedRole || !form.weeks) {
      setError("Please select all fields before generating your roadmap.");
      return;
    }

    const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      setError("Missing Gemini API key. Add VITE_GEMINI_API_KEY in your frontend .env file.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const prompt = `You are an expert interview coach. Create a professional interview preparation roadmap.

Target Company: ${trimmedCompany}
Role: ${trimmedRole}
Duration: ${form.weeks} weeks

Return ONLY valid JSON with this exact structure:
{
  "plan": [
    {
      "week": 1,
      "title": "Week focus title",
      "tasks": ["task 1", "task 2", "task 3", "task 4"]
    }
  ]
}

Rules:
- Create exactly ${form.weeks} week objects.
- Keep each week highly practical and role-specific.
- Include 4-6 concise tasks per week.
- Cover DSA/coding, system design (if relevant), behavioral prep, and mock practice.
- Keep titles and tasks professional, clear, and actionable.
- Do not include markdown, explanation, or code fences.`;

      const data = await generateRoadmapWithGemini({ apiKey, prompt });
      const aiText = data?.candidates?.[0]?.content?.parts?.map((part) => part?.text || "").join("\n") || "";
      const parsed = extractJsonObject(aiText);

      if (!parsed || !Array.isArray(parsed.plan) || parsed.plan.length === 0) {
        throw new Error("AI response format was invalid.");
      }

      const normalizedPlan = {
        meta: {
          company: trimmedCompany,
          role: trimmedRole,
          weeks: Number(form.weeks)
        },
        plan: parsed.plan.map((week, index) => ({
          week: Number(week?.week) || index + 1,
          title: week?.title?.toString()?.trim() || `Week ${index + 1} Focus`,
          tasks: Array.isArray(week?.tasks)
            ? week.tasks.map((task) => task?.toString()?.trim()).filter(Boolean).slice(0, 6)
            : []
        }))
      };

      if (normalizedPlan.plan.some((week) => week.tasks.length === 0)) {
        throw new Error("AI returned incomplete tasks for one or more weeks.");
      }

      setPlan(normalizedPlan);
      localStorage.setItem("prep_ai_study_plan", JSON.stringify(normalizedPlan));
    } catch (generationError) {
      console.error("Roadmap generation error:", generationError);
      setError(
        generationError?.message
          ? `Unable to generate roadmap: ${generationError.message}`
          : "Unable to generate roadmap right now. Please check your API key and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className="p-6 md:p-10 space-y-8"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-800">AI Study Roadmap</h3>
                <p className="text-slate-500">Personalized preparation strategy generated by Gemini.</p>
              </div>
              <button
                type="button"
                onClick={handleGoBack}
                className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
              >
                Go Back
              </button>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Target Company</label>
                <select
                  className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                >
                  <option value="">None</option>
                  {TOP_COMPANIES.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                  <option value="__custom__">Other (Enter manually)</option>
                </select>
                {form.company === "__custom__" && (
                  <input
                    type="text"
                    className="w-full mt-3 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={form.customCompany}
                    onChange={(e) => setForm({ ...form, customCompany: e.target.value })}
                    placeholder="Enter company name"
                  />
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Role</label>
                <input
                  type="text"
                  className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="None"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Duration (Weeks)</label>
                <select
                  className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={form.weeks}
                  onChange={(e) => setForm({ ...form, weeks: e.target.value ? parseInt(e.target.value, 10) : "" })}
                >
                  <option value="">None</option>
                  {[1, 2, 4, 6, 8, 12].map((w) => (
                    <option key={w} value={w}>
                      {w} Week{w > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="bg-indigo-600 text-white rounded-xl h-[46px] flex items-center justify-center gap-2 font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Plan
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center gap-3 text-rose-700">
                <AlertCircle size={20} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {plan && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {plan.plan.map((week, idx) => (
                  <div
                    key={`${week.week || idx}-week`}
                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="bg-indigo-100 text-indigo-600 text-xs font-bold px-3 py-1 rounded-full uppercase">
                        Week {week.week || idx + 1}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-800 mb-4">{week.title}</h4>
                    <ul className="space-y-3">
                      {week.tasks.map((task, i) => (
                        <li key={`${idx}-${i}`} className="flex items-start gap-3">
                          <div className="mt-1">
                            <Circle className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                          </div>
                          <span className="text-sm text-slate-600 leading-snug">{task}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => handleViewDayWise(week, idx)}
                      className="mt-6 w-full bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl py-2.5 text-sm font-bold hover:bg-indigo-100 transition-all"
                    >
                      View Day-wise Plan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Roadmap;
