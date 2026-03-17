import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Sparkles,
  Loader2,
  ChevronLeft,
  Send,
  Award,
  MessageSquare,
  CheckCircle2,
  BookOpen,
  Quote,
  RefreshCw
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const PracticeSession = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const questionData = location.state?.question;

  const [sessionInfo, setSessionInfo] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("question");

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  useEffect(() => {
    if (questionData) {
      setSessionInfo({ company: questionData.company, type: `${questionData.difficulty} Challenge` });
      setQuestion({ question: questionData.text, context: `Topic: ${questionData.topic}` });
    }
  }, [questionData]);

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setLoading(true);

    // Simulate AI feedback (replace with actual API call)
    setTimeout(() => {
      const mockFeedback = {
        score: Math.floor(Math.random() * 30) + 70,
        strengths: ["Clear explanation", "Good structure", "Relevant examples"],
        feedback: [
          "Consider adding more technical depth to your answer",
          "Include time and space complexity analysis",
          "Mention edge cases and how you'd handle them"
        ],
        sampleAnswer:
          "A comprehensive answer would start by clarifying the requirements, then present the solution with optimal time complexity O(n log n). We'd discuss trade-offs between different approaches, handle edge cases like empty inputs, and conclude with testing strategies."
      };
      setFeedback(mockFeedback);
      setStage("feedback");
      setLoading(false);

      // Save performance
      const existingPerf = JSON.parse(localStorage.getItem("prep_ai_performance") || "[]");
      existingPerf.push({
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: mockFeedback.score
      });
      localStorage.setItem("prep_ai_performance", JSON.stringify(existingPerf));
    }, 2000);
  };

  const handleBack = () => {
    navigate("/student/bank");
  };

  if (!sessionInfo || !question) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={displayName} onLogout={onLogout} user={user} />
          <div className="p-10 text-center">
            <p className="text-slate-500">No question data found. Please select a question from the bank.</p>
            <button
              onClick={handleBack}
              className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all"
            >
              Go Back
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className="p-6 md:p-10 max-w-6xl mx-auto"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          <button
            onClick={handleBack}
            className="group flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-all mb-8 font-black text-xs uppercase tracking-widest"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Exit Session
          </button>

          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl shadow-indigo-500/5 overflow-hidden scale-in">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 opacity-10 rounded-full -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-indigo-600 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-[0.2em]">
                    PrepAI Live
                  </span>
                  <span className="bg-white/10 text-white/60 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-[0.2em]">
                    {sessionInfo.type}
                  </span>
                </div>
                <h3 className="text-3xl font-black tracking-tight">{sessionInfo.company} Prep</h3>
              </div>
              <div className="relative z-10 hidden sm:flex h-12 w-12 bg-white/10 items-center justify-center rounded-2xl backdrop-blur-md">
                <Sparkles size={24} className="text-indigo-400" />
              </div>
            </div>

            <div className="p-8 md:p-12">
              {stage === "question" ? (
                <div className="space-y-10">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 text-indigo-600">
                      <div className="h-[1px] flex-1 bg-indigo-100"></div>
                      <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-[0.3em]">
                        <MessageSquare size={16} />
                        The Question
                      </div>
                      <div className="h-[1px] flex-1 bg-indigo-100"></div>
                    </div>

                    <div className="relative p-8 rounded-3xl bg-slate-50 border border-slate-100 group">
                      <Quote className="absolute -top-3 -left-3 text-indigo-100 h-10 w-10 rotate-180" />
                      <h4 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight mb-4 relative z-10">
                        {question?.question}
                      </h4>
                      <p className="text-indigo-600/60 text-xs font-bold bg-white/60 px-4 py-2 rounded-xl inline-flex items-center gap-2 border border-white">
                        <BookOpen size={14} />
                        <span className="font-black uppercase tracking-widest">Context:</span> {question?.context}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        Your Response
                      </label>
                      <span className="text-[10px] font-bold text-slate-300">{answer.length} characters</span>
                    </div>
                    <textarea
                      className="w-full h-56 border-2 border-slate-100 rounded-3xl p-8 focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 text-lg leading-relaxed placeholder:text-slate-200"
                      placeholder="Draft your brilliant answer here..."
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end items-center pt-2">
                    <button
                      onClick={handleSubmit}
                      disabled={loading || !answer.trim()}
                      className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-2xl shadow-indigo-500/20 active:scale-95"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                      Get AI Critique
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-10 animate-in zoom-in-95 duration-500">
                  <div className="flex flex-col md:flex-row gap-10 items-stretch">
                    <div className="w-full md:w-1/3 bg-slate-900 p-8 rounded-[2rem] text-center text-white relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-700 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                      <div className="relative z-10">
                        <Award className="w-14 h-14 text-indigo-400 mx-auto mb-4 animate-bounce" />
                        <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-2">
                          Final Score
                        </p>
                        <div className="text-7xl font-black mb-4">{feedback.score}</div>
                        <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden border border-white/5">
                          <div
                            className="bg-indigo-400 h-full rounded-full transition-all duration-[1.5s] ease-out shadow-lg"
                            style={{ width: `${feedback.score}%` }}
                          />
                        </div>
                        <p className="mt-6 text-xs font-bold text-white/70 italic">
                          {feedback.score >= 80
                            ? "Stellar Performance!"
                            : feedback.score >= 60
                            ? "Solid foundation."
                            : "Needs practice."}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 space-y-8">
                      <div>
                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                          <CheckCircle2 className="text-emerald-500" size={14} />
                          Key Strengths
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {feedback.strengths.map((s, i) => (
                            <div
                              key={i}
                              className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-black border border-emerald-100"
                            >
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                          <Sparkles className="text-indigo-500" size={14} />
                          Refinement Logic
                        </h5>
                        <ul className="space-y-3">
                          {feedback.feedback.map((f, i) => (
                            <li
                              key={i}
                              className="text-sm font-medium text-slate-600 flex items-start gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100/50 group hover:border-indigo-100 transition-all"
                            >
                              <span className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-indigo-600 font-black text-[10px] shadow-sm shrink-0">
                                {i + 1}
                              </span>
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 rounded-[2rem] bg-indigo-50 border border-indigo-100 relative group transition-all hover:bg-indigo-100/30">
                    <Quote className="absolute top-6 right-6 text-indigo-200 h-10 w-10 opacity-40" />
                    <h5 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-4">
                      Sample Masterpiece
                    </h5>
                    <p className="text-indigo-900/80 text-lg leading-relaxed italic font-medium">
                      "{feedback.sampleAnswer}"
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end items-center gap-6 pt-4 border-t border-slate-100">
                    <button
                      onClick={handleBack}
                      className="w-full sm:w-auto bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                    >
                      End Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PracticeSession;
