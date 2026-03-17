import React, { useState } from "react";
import "./Enhance.css";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  Sparkles,
  ArrowLeft,
  Copy,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Zap,
  Loader,
} from "lucide-react";

const API_BASE_URL = window.__API_BASE__ || "http://localhost:8000";

const Enhance = ({ user, onLogout, onBack }) => {
  const [activeTab, setActiveTab] = useState("resume"); // resume, profile, cover-letter
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [enhancementHistory, setEnhancementHistory] = useState([]);
  const [copied, setCopied] = useState(false);

  const enhancementPrompts = {
    resume: {
      title: "Resume Enhancement",
      placeholder:
        "Paste your resume text or describe what you want to enhance...",
      suggestions: [
        "Improve This Experience",
        "Better Job Description",
        "Stronger Skills Section",
        "Action-Driven Summary",
        "Fix Grammar & Style",
        "Quantify Achievements",
      ],
    },
    profile: {
      title: "Profile Enhancement",
      placeholder:
        "Paste your profile bio or description to get AI suggestions...",
      suggestions: [
        "Professional Bio",
        "Career Summary",
        "About Section",
        "Tagline Alternatives",
        "Highlight Skills",
        "Improve Clarity",
      ],
    },
    "cover-letter": {
      title: "Cover Letter Enhancement",
      placeholder: "Paste your cover letter for AI-powered suggestions...",
      suggestions: [
        "Stronger Opening",
        "Better Body Paragraphs",
        "Compelling Closing",
        "Fix Grammar",
        "More Professional Tone",
        "Add Personality",
      ],
    },
  };

  const currentTab = enhancementPrompts[activeTab];

  const getAuthToken = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return localStorage.getItem("token") || "";
    try {
      const parsed = JSON.parse(storedUser);
      return parsed.token || parsed.access || localStorage.getItem("token") || "";
    } catch (error) {
      return localStorage.getItem("token") || "";
    }
  };

  const handleEnhance = async (suggestionType) => {
    if (!input.trim()) {
      alert("Please enter some text to enhance");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/resume/enhance/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          text: input,
          content: input,
          section: suggestionType,
          suggestion_type: suggestionType,
          content_type: activeTab,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const newSuggestion = {
          id: Date.now(),
          original: input,
          enhanced: data.enhanced_text || data.enhanced_content || data.suggestion,
          type: suggestionType,
          timestamp: new Date().toLocaleString(),
          rating: 0,
        };

        setSuggestions([newSuggestion, ...suggestions]);
        setEnhancementHistory([newSuggestion, ...enhancementHistory]);
        setSelectedSuggestion(newSuggestion);
      } else {
        alert("Failed to enhance text");
      }
    } catch (error) {
      console.error("Error enhancing text:", error);
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteSuggestion = (id) => {
    setSuggestions(suggestions.filter((s) => s.id !== id));
    if (selectedSuggestion?.id === id) {
      setSelectedSuggestion(null);
    }
  };

  const handleRateSuggestion = (id, rating) => {
    setSuggestions(
      suggestions.map((s) =>
        s.id === id ? { ...s, rating: rating } : s
      )
    );
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar user={user} onLogout={onLogout} />
        <div className="dashboard-body enhance-wrapper">
          {/* Header */}
          <div className="enhance-header">
            <div className="header-left">
              <button className="btn-back" onClick={onBack}>
                <ArrowLeft size={16} /> Back to Profile
              </button>
              <div>
                <h1>
                  <Sparkles size={20} /> AI Enhancement
                </h1>
                <p>Get AI-powered suggestions to improve your resume, profile, and more</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="enhance-tabs">
            <button
              className={`tab-btn ${activeTab === "resume" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("resume");
                setSuggestions([]);
                setInput("");
              }}
            >
              Resume Enhancement
            </button>
            <button
              className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("profile");
                setSuggestions([]);
                setInput("");
              }}
            >
              Profile Enhancement
            </button>
            <button
              className={`tab-btn ${activeTab === "cover-letter" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("cover-letter");
                setSuggestions([]);
                setInput("");
              }}
            >
              Cover Letter Enhancement
            </button>
          </div>

          <div className="enhance-content">
            {/* Input Section */}
            <div className="enhance-input-section">
              <div className="input-card">
                <div className="card-header">
                  <h2>{currentTab.title}</h2>
                  <span className="badge">Input</span>
                </div>

                <textarea
                  className="enhance-textarea"
                  placeholder={currentTab.placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  rows={6}
                />

                <div className="suggestions-grid">
                  <div className="suggestions-header">
                    <span>Quick Suggestions:</span>
                  </div>
                  <div className="suggestion-buttons">
                    {currentTab.suggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        className="suggestion-btn"
                        onClick={() => handleEnhance(suggestion)}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader size={14} className="spinner" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} /> {suggestion}
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Output Section */}
            <div className="enhance-output-section">
              {suggestions.length > 0 ? (
                <div className="output-card">
                  <div className="card-header">
                    <h2>Enhanced Suggestions</h2>
                    <span className="badge">{suggestions.length}</span>
                  </div>

                  <div className="suggestions-list">
                    {suggestions.map((suggestion) => (
                      <div
                        key={suggestion.id}
                        className={`suggestion-item ${
                          selectedSuggestion?.id === suggestion.id ? "active" : ""
                        }`}
                      >
                        <div
                          className="suggestion-header"
                          onClick={() => setSelectedSuggestion(suggestion)}
                        >
                          <div className="suggestion-info">
                            <span className="suggestion-type">
                              {suggestion.type}
                            </span>
                            <span className="suggestion-time">
                              {suggestion.timestamp}
                            </span>
                          </div>
                          <div className="suggestion-controls">
                            <div className="rating-buttons">
                              <button
                                className={`rate-btn ${
                                  suggestion.rating === 1 ? "active" : ""
                                }`}
                                onClick={() =>
                                  handleRateSuggestion(suggestion.id, 1)
                                }
                              >
                                <ThumbsUp size={14} />
                              </button>
                              <button
                                className={`rate-btn ${
                                  suggestion.rating === -1 ? "active" : ""
                                }`}
                                onClick={() =>
                                  handleRateSuggestion(suggestion.id, -1)
                                }
                              >
                                <ThumbsDown size={14} />
                              </button>
                            </div>
                            <button
                              className="btn-delete-small"
                              onClick={() => handleDeleteSuggestion(suggestion.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {selectedSuggestion?.id === suggestion.id && (
                          <div className="suggestion-detail">
                            <div className="detail-section">
                              <h4>Original</h4>
                              <div className="detail-text original">
                                {suggestion.original}
                              </div>
                            </div>

                            <div className="detail-divider">↓ Enhanced ↓</div>

                            <div className="detail-section">
                              <h4>Enhanced Version</h4>
                              <div className="detail-text enhanced">
                                {suggestion.enhanced}
                              </div>
                              <button
                                className="btn-copy"
                                onClick={() =>
                                  handleCopy(suggestion.enhanced)
                                }
                              >
                                <Copy size={14} />
                                {copied ? "Copied!" : "Copy"}
                              </button>
                            </div>

                            <div className="ai-note">
                              <Zap size={14} />
                              <span>
                                AI Suggestion - Review and customize as needed
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <Sparkles size={48} />
                  <h3>No Suggestions Yet</h3>
                  <p>Enter text in the input area and select a suggestion type to get AI-powered enhancements</p>
                </div>
              )}
            </div>
          </div>

          {/* History Section */}
          {enhancementHistory.length > 0 && (
            <div className="enhance-history">
              <div className="history-header">
                <h2>Enhancement History</h2>
                <span className="badge">{enhancementHistory.length}</span>
              </div>

              <div className="history-grid">
                {enhancementHistory.slice(0, 6).map((item) => (
                  <div key={item.id} className="history-card">
                    <div className="history-type">{item.type}</div>
                    <div className="history-preview">
                      {item.enhanced.substring(0, 80)}
                      {item.enhanced.length > 80 ? "..." : ""}
                    </div>
                    <div className="history-timestamp">{item.timestamp}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips Section */}
          <div className="enhance-tips">
            <h3>Tips for Best Results</h3>
            <div className="tips-grid">
              <div className="tip">
                <span className="tip-icon">1</span>
                <h4>Be Specific</h4>
                <p>Provide detailed context for better AI suggestions</p>
              </div>
              <div className="tip">
                <span className="tip-icon">2</span>
                <h4>Review Carefully</h4>
                <p>Always review AI suggestions before using them</p>
              </div>
              <div className="tip">
                <span className="tip-icon">3</span>
                <h4>Maintain Authenticity</h4>
                <p>Customize suggestions to match your voice and experience</p>
              </div>
              <div className="tip">
                <span className="tip-icon">4</span>
                <h4>Rate Suggestions</h4>
                <p>Feedback helps us improve the AI model</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Enhance;
