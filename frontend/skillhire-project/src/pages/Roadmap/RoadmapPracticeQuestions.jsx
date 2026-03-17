import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, CircleHelp, ExternalLink, Loader2, Sparkles } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const buildQuestions = ({ practiceType, activity, roadmapMeta }) => {
  const company = roadmapMeta?.company || "your target company";
  const role = roadmapMeta?.role || "your target role";

  const baseByType = {
    "system-design": [
      `Design a URL shortener for ${company}. What trade-offs would you make for scale vs latency?`,
      `How would you design a notification system for ${role} workflows with retries and dead-letter queues?`,
      "Explain database sharding strategies and when to prefer horizontal partitioning.",
      "How would you design caching layers and cache invalidation for high-read APIs?",
      "Design an interview scheduler backend supporting conflict detection and reminders.",
      "How would you monitor and alert for system reliability in production?",
      "Compare eventual consistency vs strong consistency for user-facing systems.",
      "How would you design rate limiting for public APIs?"
    ],
    behavioral: [
      `Tell me about a time you handled a difficult stakeholder while working as a ${role} candidate.`,
      `Why do you want to join ${company} for the ${role} position?`,
      "Describe a conflict in your team and how you resolved it.",
      "Tell me about a failure and what you learned from it.",
      "Describe a situation where you had to learn quickly under pressure.",
      "How do you prioritize when deadlines conflict?",
      "Tell me about a time you improved an existing process.",
      "What would your previous teammates say is your biggest strength?"
    ],
    "previous-questions": [
      `List common ${company} interview rounds for ${role} and explain how you would prepare for each.`,
      "What are frequent elimination mistakes candidates make in technical rounds?",
      "Which core topics are repeatedly asked for this role and why?",
      "How would you structure your revision for top 50 recurring interview questions?",
      "What are common follow-up questions after solving a coding problem?",
      "How should you present trade-offs when discussing your solution?",
      "How would you answer if asked to optimize time and space complexity further?",
      "What are high-impact behavioral questions usually asked in final rounds?"
    ],
    general: [
      `What are the top 10 competencies expected for a ${role} at ${company}?`,
      "Create a 7-day preparation checklist with measurable daily goals.",
      "Which topics should be revised first based on expected interview weightage?",
      "How would you identify and close your weakest topic in one week?",
      "How do you split prep time between coding, design, and behavioral rounds?",
      "What is a strong strategy for mock interview feedback loops?",
      "How do you convert interview feedback into focused action items?",
      "What should your final 48-hour prep look like before interviews?"
    ]
  };

  const contextual = [
    `For this roadmap task "${activity}", what are the most important sub-topics to master for ${company}?`,
    `What are 5 interview-style questions directly related to "${activity}" for a ${role}?`,
    `How would you evaluate whether your preparation for "${activity}" is interview-ready?`,
    `What practical exercises should be completed for "${activity}" before moving to the next week?`
  ];

  const primary = baseByType[practiceType] || baseByType.general;
  return [...primary, ...contextual].slice(0, 12);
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
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  if (!response.ok) {
    throw new Error(await parseGeminiError(response));
  }

  const data = await response.json();
  const models = Array.isArray(data?.models) ? data.models : [];
  return models
    .filter((model) => Array.isArray(model?.supportedGenerationMethods) && model.supportedGenerationMethods.includes("generateContent"))
    .map((model) => model?.name)
    .filter(Boolean);
};

const generateQuestionsWithGemini = async ({ apiKey, prompt }) => {
  const availableModels = await listGenerateContentModels(apiKey);
  const preferredOrder = [
    "models/gemini-2.5-flash",
    "models/gemini-2.0-flash",
    "models/gemini-1.5-flash",
    "models/gemini-1.5-pro"
  ];

  const preferredModels = preferredOrder.filter((model) => availableModels.includes(model));
  const remainingModels = availableModels.filter((model) => !preferredModels.includes(model));
  const modelsToTry = [...preferredModels, ...remainingModels];

  if (modelsToTry.length === 0) {
    throw new Error("No supported Gemini models found for this API key.");
  }

  let lastError = "";

  for (const model of modelsToTry) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 }
      })
    });

    if (!response.ok) {
      lastError = await parseGeminiError(response);
      continue;
    }

    return await response.json();
  }

  throw new Error(lastError || "Gemini request failed for all models.");
};

const getQuestionResource = (question = "", practiceType = "general") => {
  const text = question.toLowerCase();

  if (practiceType === "coding") {
    return {
      label: "Solve on LeetCode",
      url: `https://leetcode.com/problemset/?search=${encodeURIComponent(question)}`,
      type: "leetcode"
    };
  }

  if (["system-design", "behavioral", "previous-questions", "general"].includes(practiceType)) {
    return {
      label: "Read Theory Content",
      url: `https://www.geeksforgeeks.org/?s=${encodeURIComponent(question)}`,
      type: "theory"
    };
  }

  const codingKeywords = [
    "code",
    "coding",
    "leetcode",
    "algorithm",
    "dsa",
    "data structure",
    "array",
    "string",
    "tree",
    "graph",
    "dynamic programming",
    "aptitude",
    "reasoning",
    "quant",
    "logical",
    "course",
    "problem",
    "complexity"
  ];

  const theoryKeywords = [
    "explain",
    "difference",
    "compare",
    "concept",
    "system design",
    "database",
    "dbms",
    "operating system",
    "networking",
    "oops",
    "architecture",
    "principle",
    "behavioral",
    "why"
  ];

  const isCodingType = codingKeywords.some((keyword) => text.includes(keyword));
  const isTheoryType = theoryKeywords.some((keyword) => text.includes(keyword));

  if (isCodingType) {
    return {
      label: "Solve on LeetCode",
      url: `https://leetcode.com/problemset/?search=${encodeURIComponent(question)}`,
      type: "leetcode"
    };
  }

  if (isTheoryType || practiceType === "system-design" || practiceType === "behavioral") {
    return {
      label: "Read Theory Content",
      url: `https://www.geeksforgeeks.org/?s=${encodeURIComponent(question)}`,
      type: "theory"
    };
  }

  return {
    label: "Read Related Content",
    url: `https://www.geeksforgeeks.org/?s=${encodeURIComponent(question)}`,
    type: "theory"
  };
};

const RoadmapPracticeQuestions = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const activity = location.state?.activity || "Selected roadmap activity";
  const day = location.state?.day || "Day";
  const weekNumber = location.state?.weekNumber;
  const weekTitle = location.state?.weekTitle;
  const practiceType = location.state?.practiceType || "general";
  const roadmapMeta = location.state?.roadmapMeta || null;
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fallbackQuestions = useMemo(
    () => buildQuestions({ practiceType, activity, roadmapMeta }),
    [practiceType, activity, roadmapMeta]
  );

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/student/roadmap");
  };

  const leetCodeTopicUrl = useMemo(() => {
    const topic = [activity, weekTitle, roadmapMeta?.role].filter(Boolean).join(" ");
    return `https://leetcode.com/problemset/?search=${encodeURIComponent(topic || "algorithms")}`;
  }, [activity, weekTitle, roadmapMeta]);

  const generateAiQuestions = useCallback(async () => {
    const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();

    if (!apiKey) {
      setError("Missing Gemini API key. Showing curated questions.");
      setQuestions(fallbackQuestions);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const company = roadmapMeta?.company || "the target company";
      const role = roadmapMeta?.role || "the target role";
      const prompt = `You are an expert technical interviewer.
Generate exactly 12 professional interview practice questions tailored to this context.

Practice Type: ${practiceType}
Activity: ${activity}
Day: ${day}
Week: ${weekNumber || "N/A"}
Target Company: ${company}
Target Role: ${role}

Return ONLY valid JSON in this exact format:
{
  "questions": [
    "question 1",
    "question 2"
  ]
}

Rules:
- Questions must be specific to activity and role.
- Make them interview-style, clear, and realistic.
- Avoid duplicates.
- Do not include markdown or explanations.`;

      const data = await generateQuestionsWithGemini({ apiKey, prompt });
      const aiText = data?.candidates?.[0]?.content?.parts?.map((part) => part?.text || "").join("\n") || "";
      const parsed = extractJsonObject(aiText);
      const aiQuestions = Array.isArray(parsed?.questions)
        ? parsed.questions.map((q) => q?.toString()?.trim()).filter(Boolean).slice(0, 12)
        : [];

      if (aiQuestions.length < 8) {
        throw new Error("AI returned too few valid questions.");
      }

      setQuestions(aiQuestions);
    } catch (generationError) {
      console.error("Practice question generation error:", generationError);
      setError("Could not load AI questions right now. Showing curated questions.");
      setQuestions(fallbackQuestions);
    } finally {
      setLoading(false);
    }
  }, [activity, day, fallbackQuestions, practiceType, roadmapMeta, weekNumber]);

  useEffect(() => {
    generateAiQuestions();
  }, [generateAiQuestions]);

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div className="p-6 md:p-10 space-y-6" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-800">Practice Questions</h3>
                <p className="text-slate-500">
                  {day} • Week {weekNumber || "-"}: {weekTitle || "Roadmap Focus"}
                </p>
                <p className="text-sm text-indigo-600 font-semibold mt-1">Activity: {activity}</p>
              </div>
              <button
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                <ArrowLeft size={16} />
                Go Back
              </button>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 text-sm text-slate-700">
              Questions are tailored to your roadmap inputs
              {roadmapMeta?.company ? ` (${roadmapMeta.company}` : ""}
              {roadmapMeta?.role ? ` • ${roadmapMeta.role}` : ""}
              {roadmapMeta?.company ? ")" : ""}
              .
            </div>

            {error && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700 flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={generateAiQuestions}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Regenerate AI Questions
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {questions.map((question, index) => (
                (() => {
                  const resource = getQuestionResource(question, practiceType);
                  return (
                <div
                  key={`practice-question-${index}`}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <CircleHelp className="w-4 h-4 text-indigo-500 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-slate-700 leading-snug">{question}</p>
                      <div className="mt-2">
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                        >
                          {resource.label}
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                  );
                })()
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/student/mock-interview"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all"
              >
                Start Mock Interview
              </Link>
              <a
                href={leetCodeTopicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
              >
                Open LeetCode
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RoadmapPracticeQuestions;
