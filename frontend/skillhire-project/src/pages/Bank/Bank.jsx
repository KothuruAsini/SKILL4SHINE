import React, { useState, useMemo } from "react";
import { jsPDF } from "jspdf";
import { Search, Download, ChevronLeft, ArrowRight, Tags, ChevronRight, Trophy, Flame, Gauge } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "../InterviewScheduler/InterviewScheduler.css";

const FIELD_OPTIONS = ["All", "Aptitude", "Reasoning", "Technical", "Behavioral", "Core Concepts"];

const TOPIC_MAP = {
  Aptitude: {
    Easy: ["Percentages", "Time and Work", "Profit and Loss", "Ratio and Proportion", "Simple Interest"],
    Medium: ["Probability", "Permutation and Combination", "Data Interpretation", "Pipes and Cisterns", "Averages"],
    Hard: ["Advanced DI", "Mixtures and Alligations", "Time-Speed-Distance", "Advanced Probability", "Quant Puzzles"]
  },
  Reasoning: {
    Easy: ["Number Series", "Coding-Decoding", "Blood Relations", "Direction Sense", "Odd One Out"],
    Medium: ["Seating Arrangement", "Syllogisms", "Statement Assumption", "Ranking and Order", "Input-Output"],
    Hard: ["Logical Puzzles", "Critical Reasoning", "Analytical Reasoning", "Data Sufficiency", "Complex Arrangement"]
  },
  Technical: {
    Easy: ["Arrays", "Strings", "Hashing", "Recursion", "Sorting"],
    Medium: ["Trees", "Graphs", "Dynamic Programming", "Greedy", "Binary Search"],
    Hard: ["Advanced Graphs", "Segment Trees", "Backtracking", "System Design Basics", "Tries"]
  },
  Behavioral: {
    Easy: ["Self Introduction", "Strengths and Weaknesses", "Teamwork", "Communication", "Motivation"],
    Medium: ["Conflict Resolution", "Leadership", "Ownership", "Time Management", "Stakeholder Handling"],
    Hard: ["Ambiguity Handling", "High-pressure Decisions", "Cross-functional Influence", "Failure Recovery", "Strategic Impact"]
  },
  "Core Concepts": {
    Easy: ["OOP", "DBMS Basics", "OS Basics", "Computer Networks", "SQL Fundamentals"],
    Medium: ["Normalization", "Indexes", "Deadlocks", "TCP vs UDP", "Process vs Thread"],
    Hard: ["Transaction Isolation", "Distributed Systems", "CPU Scheduling", "Network Protocol Stack", "Memory Management"]
  }
};

const COMPANIES = ["Google", "Amazon", "Microsoft", "Meta", "Apple", "Netflix", "Adobe", "Uber", "Infosys", "TCS", "Wipro", "Accenture"];

const APTITUDE_TOPIC_URLS = {
  "Percentages": "https://www.indiabix.com/aptitude/percentage/",
  "Time and Work": "https://www.indiabix.com/aptitude/time-and-work/",
  "Profit and Loss": "https://www.indiabix.com/aptitude/profit-and-loss/",
  "Ratio and Proportion": "https://www.indiabix.com/aptitude/ratio-and-proportion/",
  "Simple Interest": "https://www.indiabix.com/aptitude/simple-interest/",
  "Probability": "https://www.indiabix.com/aptitude/probability/",
  "Permutation and Combination": "https://www.indiabix.com/aptitude/permutation-and-combination/",
  "Data Interpretation": "https://www.indiabix.com/data-interpretation/questions-and-answers/",
  "Pipes and Cisterns": "https://www.indiabix.com/aptitude/problems-on-pipes-and-cisterns/",
  "Averages": "https://www.indiabix.com/aptitude/average/",
  "Advanced DI": "https://www.indiabix.com/data-interpretation/questions-and-answers/",
  "Mixtures and Alligations": "https://www.indiabix.com/aptitude/alligation-or-mixture/",
  "Time-Speed-Distance": "https://www.indiabix.com/aptitude/time-and-distance/",
  "Advanced Probability": "https://www.indiabix.com/aptitude/probability/",
  "Quant Puzzles": "https://www.indiabix.com/aptitude/questions-and-answers/"
};

const REASONING_TOPIC_URLS = {
  "Number Series": "https://www.indiabix.com/logical-reasoning/number-series/",
  "Coding-Decoding": "https://www.indiabix.com/verbal-reasoning/coding-and-decoding/",
  "Blood Relations": "https://www.indiabix.com/verbal-reasoning/blood-relation-test/",
  "Direction Sense": "https://www.indiabix.com/verbal-reasoning/direction-sense-test/",
  "Odd One Out": "https://www.indiabix.com/non-verbal-reasoning/odd-man-out-and-series/",
  "Seating Arrangement": "https://www.indiabix.com/verbal-reasoning/seating-arrangement/",
  "Syllogisms": "https://www.indiabix.com/verbal-reasoning/logical-deduction/",
  "Statement Assumption": "https://www.indiabix.com/verbal-reasoning/statement-and-assumption/",
  "Ranking and Order": "https://www.indiabix.com/verbal-reasoning/order-and-ranking/",
  "Input-Output": "https://www.indiabix.com/verbal-reasoning/data-sufficiency/",
  "Logical Puzzles": "https://www.indiabix.com/logical-reasoning/logical-problems/",
  "Critical Reasoning": "https://www.indiabix.com/verbal-reasoning/analogy/",
  "Analytical Reasoning": "https://www.indiabix.com/logical-reasoning/questions-and-answers/",
  "Data Sufficiency": "https://www.indiabix.com/verbal-reasoning/data-sufficiency/",
  "Complex Arrangement": "https://www.indiabix.com/verbal-reasoning/seating-arrangement/"
};

const getPlatformForField = (field, index) => {
  if (field === "Technical") return "LeetCode";
  if (field === "Reasoning" || field === "Aptitude") return "IndiaBix";
  return "GeeksforGeeks";
};

const buildTopicLink = ({ field, topic, difficulty, question, platform }) => {
  const query = `${field} ${topic} ${difficulty} ${question}`;

  if (field === "Aptitude") {
    return APTITUDE_TOPIC_URLS[topic] || "https://www.indiabix.com/aptitude/questions-and-answers/";
  }

  if (field === "Reasoning") {
    return REASONING_TOPIC_URLS[topic] || "https://www.indiabix.com/logical-reasoning/questions-and-answers/";
  }

  if (platform === "LeetCode") {
    return `https://leetcode.com/problemset/?search=${encodeURIComponent(`${topic} ${difficulty}`)}`;
  }

  if (platform === "HackerRank") {
    if (field === "Reasoning") {
      return `https://www.hackerrank.com/search?search=${encodeURIComponent(`reasoning ${topic} questions`)}`;
    }
    return `https://www.hackerrank.com/search?search=${encodeURIComponent(query)}`;
  }

  if (field === "Reasoning") {
    return `https://www.geeksforgeeks.org/?s=${encodeURIComponent(`reasoning ${topic} questions`)}`;
  }

  return `https://www.geeksforgeeks.org/?s=${encodeURIComponent(query)}`;
};

const buildQuestionText = ({ field, topic, difficulty, index }) => {
  return `${topic}: ${difficulty} level previous-year style question set #${index + 1} for ${field}`;
};

const generateQuestions = () => {
  const levels = ["Easy", "Medium", "Hard"];
  const fields = ["Aptitude", "Reasoning", "Technical", "Behavioral", "Core Concepts"];
  const generated = [];

  fields.forEach((field) => {
    levels.forEach((difficulty) => {
      const topics = TOPIC_MAP[field][difficulty];
      for (let index = 0; index < 100; index += 1) {
        const topic = topics[index % topics.length];
        const platform = getPlatformForField(field, index);
        const company = COMPANIES[index % COMPANIES.length];
        const year = 2022 + (index % 4);
        const text = buildQuestionText({ field, topic, difficulty, index });
        const id = `${field.replace(/\s+/g, "").slice(0, 3).toUpperCase()}-${difficulty.slice(0, 1)}-${index + 1}`;

        generated.push({
          id,
          company,
          platform,
          year,
          field,
          topic,
          difficulty,
          text,
          link: buildTopicLink({ field, topic, difficulty, question: text, platform })
        });
      }
    });
  });

  return generated;
};

const QUESTION_BANK = generateQuestions();

const Bank = ({ onLogout, user }) => {
  const [search, setSearch] = useState("");
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedField, setSelectedField] = useState("All");
  const [selectedTopic, setSelectedTopic] = useState("All Topics");

  const displayName = useMemo(() => {
    return user?.name || user?.username || "Student";
  }, [user]);

  const handleDownload = (format) => {
    const questionsToDownload = filteredQuestions;
    if (questionsToDownload.length === 0) return;

    let content = "";
    let mimeType = "text/plain";
    let extension = "txt";

    if (format === "csv") {
      const headers = ["ID", "Company", "Platform", "Year", "Field", "Topic", "Difficulty", "Question", "Link"];
      const rows = questionsToDownload.map((q) => [
        q.id,
        q.company,
        q.platform,
        q.year,
        q.field,
        q.topic,
        q.difficulty,
        `"${q.text.replace(/"/g, '""')}"`,
        q.link
      ]);
      content = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
      mimeType = "text/csv";
      extension = "csv";
    } else if (format === "pdf") {
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 40;
      const maxTextWidth = pageWidth - margin * 2;
      let cursorY = 50;

      pdf.setFontSize(16);
      pdf.text(`PrepAI ${selectedLevel} - ${selectedField} Questions`, margin, cursorY);
      cursorY += 24;

      pdf.setFontSize(10);
      pdf.text(`Total Questions: ${questionsToDownload.length}`, margin, cursorY);
      cursorY += 20;

      questionsToDownload.forEach((q, index) => {
        const lines = [
          `${index + 1}. ${q.text}`,
          `Company: ${q.company} | Platform: ${q.platform} | Year: ${q.year}`,
          `Field: ${q.field} | Topic: ${q.topic} | Difficulty: ${q.difficulty}`,
          `Link: ${q.link}`
        ];

        lines.forEach((line) => {
          const wrapped = pdf.splitTextToSize(line, maxTextWidth);
          wrapped.forEach((part) => {
            if (cursorY > pdf.internal.pageSize.getHeight() - 40) {
              pdf.addPage();
              cursorY = 50;
            }
            pdf.text(part, margin, cursorY);
            cursorY += 14;
          });
        });

        cursorY += 10;
      });

      pdf.save(`PrepAI_${selectedLevel}_${selectedField}_${questionsToDownload.length}_Questions.pdf`);
      return;
    } else {
      content = questionsToDownload
        .map(
          (q) =>
            `ID: ${q.id}\nCompany: ${q.company}\nPlatform: ${q.platform}\nYear: ${q.year}\nField: ${q.field}\nTopic: ${q.topic}\nDifficulty: ${q.difficulty}\nQuestion: ${q.text}\nLink: ${q.link}\n${"-".repeat(70)}`
        )
        .join("\n\n");
      mimeType = "text/plain";
      extension = "txt";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `PrepAI_${selectedLevel}_${selectedField}_${questionsToDownload.length}_Questions.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredQuestions = useMemo(() => {
    if (!selectedLevel) return [];
    return QUESTION_BANK.filter(
      (q) =>
        q.difficulty === selectedLevel &&
        (selectedField === "All" || q.field === selectedField) &&
        (selectedTopic === "All Topics" || q.topic === selectedTopic) &&
        (q.text.toLowerCase().includes(search.toLowerCase()) ||
          q.company.toLowerCase().includes(search.toLowerCase()) ||
          q.topic.toLowerCase().includes(search.toLowerCase()) ||
          q.platform.toLowerCase().includes(search.toLowerCase()))
    );
  }, [selectedLevel, selectedField, selectedTopic, search]);

  const topicOptions = useMemo(() => {
    if (!selectedLevel) return ["All Topics"];
    const options = QUESTION_BANK
      .filter((q) => q.difficulty === selectedLevel && (selectedField === "All" || q.field === selectedField))
      .map((q) => q.topic);
    return ["All Topics", ...Array.from(new Set(options))];
  }, [selectedField, selectedLevel]);

  const levelStats = {
    Easy: QUESTION_BANK.filter((q) => q.difficulty === "Easy").length,
    Medium: QUESTION_BANK.filter((q) => q.difficulty === "Medium").length,
    Hard: QUESTION_BANK.filter((q) => q.difficulty === "Hard").length
  };

  const categoryCards = [
    {
      type: "Easy",
      color: "emerald",
      icon: Gauge,
      label: "Foundational",
      description: "Previous-year style basics from LeetCode, GFG, and HackerRank."
    },
    {
      type: "Medium",
      color: "amber",
      icon: Flame,
      label: "Intermediate",
      description: "Balanced coding, aptitude, and core concepts for placements."
    },
    {
      type: "Hard",
      color: "rose",
      icon: Trophy,
      label: "Advanced",
      description: "Advanced interview rounds with deeper analytical depth."
    }
  ];

  if (!selectedLevel) {
    return (
      <div className="dashboard">
        <Sidebar onLogout={onLogout} user={user} />

        <main className="content">
          <Topbar username={displayName} onLogout={onLogout} user={user} />

          <div
            className="p-6 md:p-10 space-y-10"
            style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
          >
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Question Library</h3>
              <p className="text-slate-500 font-medium">Difficulty-wise question bank with B.Tech topics: aptitude, reasoning, technical, behavioral, and core concepts.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {categoryCards.map((card, idx) => (
                <button
                  key={card.type}
                  onClick={() => setSelectedLevel(card.type)}
                  className="group bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:border-indigo-200 transition-all duration-500 text-left relative overflow-hidden flex flex-col scale-in"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="relative z-10 flex flex-col h-full">
                    <div
                      className={`w-16 h-16 rounded-[1.5rem] bg-${card.color}-500 text-white flex items-center justify-center mb-8 shadow-lg group-hover:rotate-6 transition-transform`}
                    >
                      <card.icon size={32} />
                    </div>

                    <div className="space-y-2 mb-8">
                      <div className="flex items-center gap-3">
                        <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{card.type}</h4>
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-${card.color}-50 text-${card.color}-600 border border-${card.color}-100`}
                        >
                          {levelStats[card.type]} Questions
                        </span>
                      </div>
                      <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{card.label}</p>
                    </div>

                    <p className="text-slate-500 font-medium leading-relaxed mb-8 flex-1">{card.description}</p>

                    <div
                      className={`flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] text-${card.color}-600 group-hover:gap-4 transition-all`}
                    >
                      Enter Library
                      <ArrowRight size={18} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const activeConfig = categoryCards.find((c) => c.type === selectedLevel);

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />

        <div
          className="p-6 md:p-10 space-y-8"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <button
                onClick={() => {
                  setSelectedLevel(null);
                  setSelectedField("All");
                  setSelectedTopic("All Topics");
                  setSearch("");
                }}
                className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 transition-all active:scale-90"
              >
                <ChevronLeft size={24} />
              </button>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">{selectedLevel} Level</h3>
                  <span
                    className={`bg-${activeConfig.color}-50 text-${activeConfig.color}-600 text-[10px] font-black px-2.5 py-1 rounded-full border border-${activeConfig.color}-100 uppercase tracking-widest`}
                  >
                    {levelStats[selectedLevel]} Total
                  </span>
                </div>
                <p className="text-slate-500 font-medium">
                  Previous-year style questions from LeetCode, GeeksforGeeks, and HackerRank for {activeConfig.label.toLowerCase()} rounds.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleDownload("txt")}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
              >
                <Download size={18} />
                Download TXT
              </button>
              <button
                onClick={() => handleDownload("csv")}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all active:scale-95"
              >
                <Download size={18} />
                Download CSV
              </button>
              <button
                onClick={() => handleDownload("pdf")}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all active:scale-95"
              >
                <Download size={18} />
                Download PDF
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-4 bg-white border border-slate-200/60 rounded-3xl shadow-sm">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder={`Filter ${selectedLevel} questions by company/topic/platform...`}
                className="w-full pl-12 pr-4 py-3 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {FIELD_OPTIONS.map((field) => (
                <button
                  key={field}
                  onClick={() => {
                    setSelectedField(field);
                    setSelectedTopic("All Topics");
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border transition-all ${
                    selectedField === field
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-600 border-slate-200 hover:border-indigo-200 hover:text-indigo-600"
                  }`}
                >
                  {field}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500">Topic</span>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white"
              >
                {topicOptions.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="group bg-white p-7 rounded-[2.5rem] border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-500 scale-in relative overflow-hidden h-full flex flex-col"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm">
                        {q.company[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{q.company}</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{q.platform} • {q.year}</p>
                      </div>
                    </div>
                    <div className={`p-2 rounded-lg bg-${activeConfig.color}-50 text-${activeConfig.color}-600`}>
                      <activeConfig.icon size={16} />
                    </div>
                  </div>

                  <div className="flex-1">
                    <p className="text-slate-700 font-bold text-base leading-relaxed mb-8 line-clamp-4 group-hover:text-indigo-900 transition-colors">
                      {q.text}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 tracking-wider bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                        <Tags size={12} className="text-slate-300" />
                        {q.topic}
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full border border-indigo-100">
                        {q.field}
                      </div>
                    </div>
                    <a
                      href={q.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-1 group-hover:gap-2 transition-all"
                    >
                      Open Question
                      <ChevronRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredQuestions.length === 0 && (
            <div className="py-24 text-center scale-in">
              <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-slate-200">
                <Search size={40} className="text-slate-200" />
              </div>
              <h4 className="text-slate-800 font-extrabold text-xl mb-2">No matches in {selectedLevel}</h4>
              <p className="text-slate-400 max-w-xs mx-auto font-medium">
                Try another field filter or keyword.
              </p>
              <button
                onClick={() => setSearch("")}
                className="mt-6 text-indigo-600 font-black text-xs uppercase tracking-widest hover:underline"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Bank;
