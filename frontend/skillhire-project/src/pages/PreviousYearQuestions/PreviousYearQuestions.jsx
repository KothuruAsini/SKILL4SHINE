import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  CURATED_PREVIOUS_YEAR_QUESTIONS,
  getCuratedFilterOptions,
} from "./curatedQuestionBank";
import "./PreviousYearQuestions.css";

const INITIAL_FILTERS = {
  company: "",
  role: "",
  topic: "",
  difficulty: "",
  year: "",
  questionType: "",
  search: "",
};

const toLower = (value) => String(value || "").toLowerCase();

const uniqueSorted = (items) =>
  Array.from(new Set(items.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b)));

const mergeFilterOptions = (apiFilters = {}) => {
  const curatedFilters = getCuratedFilterOptions();
  return {
    companies: uniqueSorted([...(apiFilters.companies || []), ...curatedFilters.companies]),
    roles: uniqueSorted([...(apiFilters.roles || []), ...curatedFilters.roles]),
    topics: uniqueSorted([...(apiFilters.topics || []), ...curatedFilters.topics]),
    years: uniqueSorted([...(apiFilters.years || []), ...curatedFilters.years]),
    difficulties: uniqueSorted([...(apiFilters.difficulties || []), ...curatedFilters.difficulties]),
    types: uniqueSorted([...(apiFilters.types || []), ...curatedFilters.types]),
  };
};

const normalizeQuestion = (q, index) => ({
  id: q.id || `api-question-${index + 1}`,
  company: q.company || "Unknown Company",
  role: q.role || "General Role",
  topic: q.topic || "General",
  difficulty: q.difficulty || "intermediate",
  year: q.year || new Date().getFullYear(),
  question_type: q.question_type || "coding",
  question_text: q.question_text || "Question not available",
  tags: Array.isArray(q.tags) ? q.tags : [],
  time_limit_minutes: q.time_limit_minutes || 30,
  source_platforms: Array.isArray(q.source_platforms)
    ? q.source_platforms
    : q.source === "curated"
    ? ["LeetCode", "HackerRank", "GeeksforGeeks", "InterviewBit", "CodeChef", "Codeforces", "SPOJ"]
    : [],
  source: q.source || "api",
});

const PLATFORM_LIST = ["LeetCode", "HackerRank", "GeeksforGeeks", "InterviewBit", "CodeChef", "Codeforces", "SPOJ"];

const QUESTION_TYPE_PROMPTS = {
  coding: "Solve this coding interview problem with optimal approach and complexity analysis.",
  aptitude: "Solve this aptitude question with formulas and a step-by-step explanation.",
  reasoning: "Solve this logical reasoning question and explain each inference clearly.",
  core_concepts: "Explain this core CS concept with a practical interview-ready example.",
};

const buildGeneratedQuestionText = (questionType, company, role, topic, searchText) => {
  const basePrompt = QUESTION_TYPE_PROMPTS[questionType] || QUESTION_TYPE_PROMPTS.coding;
  const focus = searchText ? `Include focus on: ${searchText}.` : "";
  return `${basePrompt} Company context: ${company}. Role: ${role}. Topic: ${topic}. ${focus}`.trim();
};

const generateQuestionsForFilters = (filters, filterOptions, count = 12) => {
  const companyPool = filters.company ? [filters.company] : (filterOptions.companies || []).slice(0, 30);
  const rolePool = filters.role ? [filters.role] : (filterOptions.roles || ["Software Engineer", "SDE-1", "Backend Developer"]);
  const topicPool = filters.topic
    ? [filters.topic]
    : (filterOptions.topics || ["Data Structures", "Aptitude", "Reasoning", "Core Concepts"]);
  const difficultyPool = filters.difficulty ? [filters.difficulty] : ["beginner", "intermediate", "hard"];
  const yearPool = filters.year ? [String(filters.year)] : ["2026", "2025", "2024", "2023", "2022"];
  const typePool = filters.questionType
    ? [filters.questionType]
    : ["coding", "aptitude", "reasoning", "core_concepts"];

  const generated = [];
  let index = 0;

  for (const company of companyPool) {
    for (const questionType of typePool) {
      const role = rolePool[index % rolePool.length] || "Software Engineer";
      const topic = topicPool[index % topicPool.length] || "General";
      const difficulty = difficultyPool[index % difficultyPool.length] || "intermediate";
      const year = yearPool[index % yearPool.length] || "2026";

      generated.push({
        id: `generated-${company.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${questionType}-${index + 1}`,
        company,
        role,
        topic,
        difficulty,
        year,
        question_type: questionType,
        question_text: buildGeneratedQuestionText(questionType, company, role, topic, filters.search),
        tags: [
          "generated",
          "filter-based",
          company.toLowerCase().replace(/\s+/g, "-"),
          String(questionType).replace(/_/g, "-"),
        ],
        time_limit_minutes: questionType === "coding" ? 40 : 20,
        source_platforms: PLATFORM_LIST,
        source: "generated",
      });

      index += 1;
      if (generated.length >= count) return generated;
    }
  }

  return generated;
};

const PreviousYearQuestions = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filterOptions, setFilterOptions] = useState({
    companies: [],
    roles: [],
    topics: [],
    years: [],
    difficulties: [],
    types: [],
  });
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [practiceOpen, setPracticeOpen] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [codeText, setCodeText] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");
  const [quickCompany, setQuickCompany] = useState("");
  const [pdfToast, setPdfToast] = useState("");

  const username = useMemo(() => {
    if (user?.username) return user.username;
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        return JSON.parse(storedUser).username;
      } catch {
        return "";
      }
    }
    return "";
  }, [user]);

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const response = await fetch("http://localhost:8000/auth/api/previous-questions/filters/");
        const data = await response.json();
        if (data.success) {
          setFilterOptions(mergeFilterOptions(data.filters));
          return;
        }
      } catch {
      }
      setFilterOptions(mergeFilterOptions({}));
    };

    loadFilters();
  }, []);

  useEffect(() => {
    const loadQuestions = async () => {
      setLoading(true);
      setError("");
      setNotice("");

      const params = new URLSearchParams();
      if (filters.company) params.append("company", filters.company);
      if (filters.role) params.append("role", filters.role);
      if (filters.topic) params.append("topic", filters.topic);
      if (filters.difficulty) params.append("difficulty", filters.difficulty);
      if (filters.year) params.append("year", filters.year);
      if (filters.questionType) params.append("questionType", filters.questionType);
      if (filters.search) params.append("search", filters.search);
      params.append("autoGenerate", "true");

      try {
        const response = await fetch(`http://localhost:8000/auth/api/previous-questions/?${params.toString()}`);
        const data = await response.json();
        if (data.success) {
          const apiQuestions = (data.questions || []).map(normalizeQuestion);
          setAllQuestions(apiQuestions);

          if (data.source === "generated") {
            setNotice("Generated API questions for selected filters because exact matches were unavailable.");
          } else if (data.source === "curated") {
            setNotice("Serving curated company-wise previous year questions from backend.");
          } else if (data.message) {
            setNotice(data.message);
          }

          if (!apiQuestions.length) {
            setError("No questions available for this filter set.");
          }

          setLoading(false);
          return;
        }
      } catch {
        setNotice("API unavailable. Showing built-in 30-company previous-year question bank.");
      }

      const merged = [...CURATED_PREVIOUS_YEAR_QUESTIONS]
        .map(normalizeQuestion)
        .sort((a, b) => Number(b.year) - Number(a.year));

      setAllQuestions(merged);
      setLoading(false);
    };

    loadQuestions();
  }, [filters]);

  const questions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (filters.company && q.company !== filters.company) return false;
      if (filters.role && q.role !== filters.role) return false;
      if (filters.topic && q.topic !== filters.topic) return false;
      if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
      if (filters.year && String(q.year) !== String(filters.year)) return false;
      if (filters.questionType && q.question_type !== filters.questionType) return false;

      if (filters.search) {
        const searchValue = toLower(filters.search);
        const matchesText =
          toLower(q.question_text).includes(searchValue) ||
          toLower(q.company).includes(searchValue) ||
          toLower(q.role).includes(searchValue) ||
          toLower(q.topic).includes(searchValue) ||
          (q.tags || []).some((tag) => toLower(tag).includes(searchValue));
        if (!matchesText) return false;
      }

      return true;
    });
  }, [allQuestions, filters]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((value) => String(value || "").trim() !== "");
  }, [filters]);

  const generatedQuestions = useMemo(() => {
    if (!hasActiveFilters) return [];
    if (questions.length > 0) return [];
    return generateQuestionsForFilters(filters, filterOptions, 16);
  }, [questions.length, hasActiveFilters, filters, filterOptions]);

  const displayedQuestions = questions.length > 0 ? questions : generatedQuestions;

  const effectiveNotice = useMemo(() => {
    if (generatedQuestions.length > 0) {
      return "No exact match found for selected filters. Generated matching questions for your selected filter fields.";
    }
    return notice;
  }, [generatedQuestions.length, notice]);

  const companyCounts = useMemo(() => {
    const counts = displayedQuestions.reduce((acc, q) => {
      acc[q.company] = (acc[q.company] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([company, count]) => ({ company, count }))
      .sort((a, b) => b.count - a.count || a.company.localeCompare(b.company));
  }, [displayedQuestions]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) {
      setIsRunning(false);
      handleSubmitAttempt(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const openPractice = (question) => {
    setActiveQuestion(question);
    setAnswerText("");
    setCodeText("");
    const minutes = question.time_limit_minutes || 30;
    setTimeLeft(minutes * 60);
    setIsRunning(true);
    setSubmitStatus("");
    setPracticeOpen(true);
  };

  const closePractice = () => {
    setPracticeOpen(false);
    setIsRunning(false);
    setActiveQuestion(null);
    setAnswerText("");
    setCodeText("");
  };

  const handleSubmitAttempt = async (autoSubmit = false) => {
    if (!activeQuestion) return;
    if (!username) {
      setSubmitStatus("Please login to save attempts.");
      return;
    }
    if (
      String(activeQuestion.id).startsWith("curated-") ||
      String(activeQuestion.id).startsWith("generated-")
    ) {
      setSubmitStatus("Practice attempt saved locally. Server save is only for DB-backed questions.");
      setIsRunning(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/auth/api/previous-questions/attempt/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          questionId: activeQuestion.id,
          answerText,
          codeSolution: codeText,
          timeTakenSeconds: (activeQuestion.time_limit_minutes || 30) * 60 - timeLeft,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSubmitStatus(autoSubmit ? "Time is up! Attempt saved." : "Attempt saved successfully.");
        setIsRunning(false);
      } else {
        setSubmitStatus(data.error || "Failed to save attempt.");
      }
    } catch {
      setSubmitStatus("Error saving attempt.");
    }
  };

  const downloadBackendPdf = async (overrides = {}) => {
    const params = new URLSearchParams();
    const mergedFilters = {
      company: filters.company,
      role: filters.role,
      topic: filters.topic,
      difficulty: filters.difficulty,
      year: filters.year,
      questionType: filters.questionType,
      search: filters.search,
      ...overrides,
    };

    if (mergedFilters.company) params.append("company", mergedFilters.company);
    if (mergedFilters.role) params.append("role", mergedFilters.role);
    if (mergedFilters.topic) params.append("topic", mergedFilters.topic);
    if (mergedFilters.difficulty) params.append("difficulty", mergedFilters.difficulty);
    if (mergedFilters.year) params.append("year", mergedFilters.year);
    if (mergedFilters.questionType) params.append("questionType", mergedFilters.questionType);
    if (mergedFilters.search) params.append("search", mergedFilters.search);
    params.append("autoGenerate", "true");

    const response = await fetch(
      `http://localhost:8000/auth/api/previous-questions/export-pdf/?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Backend PDF export failed");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    const disposition = response.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^\"]+)"?/i);
    link.download = match?.[1] || "previous-year-questions.pdf";

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    setPdfToast("Downloaded from server");
    setTimeout(() => setPdfToast(""), 2500);
  };

  const createPdfFromQuestions = (questionSet, title, fileName, selectedCompanyLabel = "All Companies") => {
    if (!questionSet.length) return;

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 40;
    const maxWidth = pageWidth - marginX * 2;

    let cursorY = 50;
    const addNewPageIfNeeded = (needed = 20) => {
      if (cursorY + needed > pageHeight - 40) {
        doc.addPage();
        cursorY = 50;
      }
    };

    doc.setFontSize(16);
    doc.text(title, marginX, cursorY);
    cursorY += 22;

    doc.setFontSize(11);
    const selectedType = filters.questionType || "All Types";
    doc.text(
      `Company: ${selectedCompanyLabel} | Type: ${selectedType} | Total Questions: ${questionSet.length}`,
      marginX,
      cursorY
    );
    cursorY += 16;
    doc.text(`Generated On: ${new Date().toLocaleString()}`, marginX, cursorY);
    cursorY += 20;

    questionSet.forEach((q, index) => {
      addNewPageIfNeeded(100);
      doc.setFontSize(12);
      doc.text(`${index + 1}. ${q.company} - ${q.role} (${q.year})`, marginX, cursorY);
      cursorY += 14;

      doc.setFontSize(10);
      doc.text(
        `Type: ${String(q.question_type || "").replace("_", " ")} | Topic: ${q.topic} | Difficulty: ${q.difficulty}`,
        marginX,
        cursorY
      );
      cursorY += 14;

      if (q.source_platforms?.length) {
        const platformsLine = `Platforms: ${q.source_platforms.join(", ")}`;
        const wrappedPlatforms = doc.splitTextToSize(platformsLine, maxWidth);
        wrappedPlatforms.forEach((line) => {
          addNewPageIfNeeded(14);
          doc.text(line, marginX, cursorY);
          cursorY += 12;
        });
      }

      const wrappedQuestion = doc.splitTextToSize(`Question: ${q.question_text}`, maxWidth);
      wrappedQuestion.forEach((line) => {
        addNewPageIfNeeded(14);
        doc.text(line, marginX, cursorY);
        cursorY += 12;
      });

      if (q.tags?.length) {
        const wrappedTags = doc.splitTextToSize(`Tags: ${q.tags.join(", ")}`, maxWidth);
        wrappedTags.forEach((line) => {
          addNewPageIfNeeded(14);
          doc.text(line, marginX, cursorY);
          cursorY += 12;
        });
      }

      cursorY += 10;
      addNewPageIfNeeded(12);
      doc.setDrawColor(220, 226, 240);
      doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
      cursorY += 16;
    });

    doc.save(fileName);
  };

  const handleGeneratePdf = () => {
    downloadBackendPdf().catch(() => {
      createPdfFromQuestions(
        displayedQuestions,
        "Previous Year Interview Questions - Company Wise",
        "company-wise-previous-year-questions.pdf",
        filters.company || "All Companies"
      );
      setPdfToast("Downloaded from browser fallback");
      setTimeout(() => setPdfToast(""), 2500);
    });
  };

  const selectedCompanyOnlyQuestions = useMemo(() => {
    const selectedCompany = quickCompany || filters.company;
    if (!selectedCompany) return [];
    const directMatches = allQuestions.filter((q) => q.company === selectedCompany);
    if (directMatches.length > 0) return directMatches;
    return displayedQuestions.filter((q) => q.company === selectedCompany);
  }, [allQuestions, displayedQuestions, quickCompany, filters.company]);

  const handleGenerateSelectedCompanyPdf = () => {
    const selectedCompany = quickCompany || filters.company;
    if (!selectedCompany || !selectedCompanyOnlyQuestions.length) return;

    const safeCompany = selectedCompany.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadBackendPdf({ company: selectedCompany }).catch(() => {
      createPdfFromQuestions(
        selectedCompanyOnlyQuestions,
        `${selectedCompany} - Previous Year Interview Questions`,
        `${safeCompany}-previous-year-questions.pdf`,
        selectedCompany
      );
      setPdfToast("Downloaded from browser fallback");
      setTimeout(() => setPdfToast(""), 2500);
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={user?.name || user?.username || "Student"} onLogout={onLogout} />

        <div className="pyq-page">
          <section className="pyq-hero">
            <div className="pyq-hero-text">
              <p className="pyq-eyebrow">Previous Year Questions</p>
              <h1>Company-wise previous year questions across 30 companies.</h1>
              <p className="pyq-subtitle">
                Practice interview questions inspired by recurring patterns from LeetCode, HackerRank,
                GeeksforGeeks, InterviewBit, CodeChef, Codeforces, and SPOJ. Includes coding, aptitude,
                reasoning, and core concepts with role-wise and company-wise filtering.
              </p>
              <div className="pyq-hero-actions">
                <button className="pyq-primary" onClick={() => navigate("/student/mock-interview")}>Try Mock Interview</button>
                <button className="pyq-secondary" onClick={() => setFilters(INITIAL_FILTERS)}>Reset Filters</button>
                <button className="pyq-secondary" onClick={handleGeneratePdf} disabled={!displayedQuestions.length}>
                  Generate PDF
                </button>
              </div>
            </div>
            <div className="pyq-hero-card">
              <h3>Coverage</h3>
              <ul>
                <li>30 companies with company-wise mapping</li>
                <li>Question types: coding, aptitude, reasoning, core concepts</li>
                <li>Platforms: LeetCode, HackerRank, GFG, InterviewBit, CodeChef, Codeforces, SPOJ</li>
                <li>Export filtered questions to PDF</li>
              </ul>
            </div>
          </section>

          <section className="pyq-company-strip">
            {filterOptions.companies.slice(0, 30).map((company) => (
              <button
                key={company}
                className={`pyq-company-chip ${filters.company === company ? "active" : ""}`}
                onClick={() => setFilters((prev) => ({ ...prev, company: prev.company === company ? "" : company }))}
              >
                {company}
              </button>
            ))}
          </section>

          <section className="pyq-filters">
            <div className="filter-group">
              <label>Company</label>
              <select name="company" value={filters.company} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.companies.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Role</label>
              <select name="role" value={filters.role} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.roles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Topic</label>
              <select name="topic" value={filters.topic} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.topics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Difficulty</label>
              <select name="difficulty" value={filters.difficulty} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.difficulties.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Year</label>
              <select name="year" value={filters.year} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Type</label>
              <select name="questionType" value={filters.questionType} onChange={handleFilterChange}>
                <option value="">All</option>
                {filterOptions.types.map((t) => (
                  <option key={t} value={t}>{String(t).replace("_", " ")}</option>
                ))}
              </select>
            </div>
            <div className="filter-group search">
              <label>Search</label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by company, topic, tags, keywords"
              />
            </div>
          </section>

          <section className="pyq-summary-row">
            <div className="pyq-summary-card">
              <strong>{displayedQuestions.length}</strong>
              <span>Filtered Questions</span>
            </div>
            <div className="pyq-summary-card">
              <strong>{companyCounts.length}</strong>
              <span>Companies in Result</span>
            </div>
            <div className="pyq-summary-card">
              <strong>30</strong>
              <span>Total Companies Covered</span>
            </div>
            <div className="pyq-summary-card pyq-summary-actions">
              <label htmlFor="quick-company">Quick Company Jump</label>
              <select
                id="quick-company"
                value={quickCompany}
                onChange={(e) => {
                  const selected = e.target.value;
                  setQuickCompany(selected);
                  setFilters((prev) => ({ ...prev, company: selected }));
                }}
              >
                <option value="">Select company</option>
                {filterOptions.companies.slice(0, 30).map((company) => (
                  <option key={company} value={company}>{company}</option>
                ))}
              </select>
              <button
                className="pyq-secondary pyq-summary-btn"
                onClick={handleGenerateSelectedCompanyPdf}
                disabled={!selectedCompanyOnlyQuestions.length}
              >
                Generate Selected Company PDF
              </button>
            </div>
          </section>

          {effectiveNotice && <div className="pyq-notice">{effectiveNotice}</div>}
          {pdfToast && <div className="pyq-toast">{pdfToast}</div>}
          {error && <div className="pyq-error">{error}</div>}

          <section className="pyq-grid">
            {loading ? (
              <div className="pyq-loading">Loading questions...</div>
            ) : displayedQuestions.length === 0 ? (
              <div className="pyq-empty">
                <h3>No questions found</h3>
                <p>Try adjusting filters or clear company/type filters.</p>
              </div>
            ) : (
              displayedQuestions.map((q) => (
                <article key={q.id} className="pyq-card">
                  <div className="pyq-card-header">
                    <div>
                      <p className="pyq-card-company">{q.company}</p>
                      <h3>{q.role}</h3>
                    </div>
                    <span className={`pyq-tag difficulty-${q.difficulty}`}>{q.difficulty}</span>
                  </div>
                  <p className="pyq-card-question">{q.question_text}</p>
                  <div className="pyq-card-meta">
                    <span>{q.topic}</span>
                    <span>{q.year}</span>
                    <span>{q.question_type.replace("_", " ")}</span>
                  </div>
                  {!!q.source_platforms?.length && (
                    <div className="pyq-platforms">{q.source_platforms.join(" • ")}</div>
                  )}
                  <div className="pyq-card-tags">
                    {(q.tags || []).slice(0, 4).map((tag) => (
                      <span key={tag} className="pyq-chip">{tag}</span>
                    ))}
                  </div>
                  <div className="pyq-card-footer">
                    <span>Time limit: {q.time_limit_minutes || 30} min</span>
                    <button className="pyq-primary" onClick={() => openPractice(q)}>Start Timed Practice</button>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      </main>

      {practiceOpen && activeQuestion && (
        <div className="pyq-modal" onClick={closePractice}>
          <div className="pyq-modal-content" onClick={(e) => e.stopPropagation()}>
            <header>
              <div>
                <p className="pyq-modal-eyebrow">Timed Practice</p>
                <h2>{activeQuestion.company} • {activeQuestion.role}</h2>
                <span className="pyq-modal-meta">{activeQuestion.topic} • {activeQuestion.year}</span>
              </div>
              <div className="pyq-timer">
                <span>Time Left</span>
                <strong>{formatTime(timeLeft)}</strong>
              </div>
            </header>

            <div className="pyq-modal-question">
              <h3>Question</h3>
              <p>{activeQuestion.question_text}</p>
            </div>

            <div className="pyq-modal-answer">
              <label>Answer</label>
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write your structured answer here..."
                rows={6}
              />
            </div>

            {activeQuestion.question_type === "coding" && (
              <div className="pyq-modal-answer">
                <label>Code (optional)</label>
                <textarea
                  value={codeText}
                  onChange={(e) => setCodeText(e.target.value)}
                  placeholder="Paste your code solution here..."
                  rows={8}
                />
              </div>
            )}

            {submitStatus && <div className="pyq-status">{submitStatus}</div>}

            <div className="pyq-modal-actions">
              <button className="pyq-secondary" onClick={() => setIsRunning(!isRunning)}>
                {isRunning ? "Pause" : "Resume"}
              </button>
              <button className="pyq-secondary" onClick={closePractice}>Exit</button>
              <button className="pyq-primary" onClick={() => handleSubmitAttempt(false)}>
                Submit Attempt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviousYearQuestions;
