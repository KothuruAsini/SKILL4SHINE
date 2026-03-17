import { useRef } from "react";

const getScoreColor = (score) => {
  if (score >= 80) return "va-score-good";
  if (score >= 60) return "va-score-mid";
  return "va-score-low";
};

const getSuggestions = (metrics) => {
  const weak = metrics.filter((metric) => metric.score < 70).sort((a, b) => a.score - b.score);
  if (!weak.length) return [];

  const suggestionMap = {
    Articulation:
      "Practice speaking slowly and clearly. Record your answers and remove filler words like 'um' and 'uh'.",
    Tone:
      "Use assertive phrases such as 'I led' and 'I achieved'. Avoid hesitant language like 'maybe' or 'I guess'.",
    Depth:
      "Use STAR format (Situation, Task, Action, Result) and include concrete examples in each answer.",
    Grammar:
      "Pause for a second before speaking so you can form complete, clean sentences.",
    Flow:
      "Use transitions like 'Additionally' and 'Building on that' to maintain smooth delivery.",
    "Tone Balance":
      "Mix professional terms with friendly language to sound both capable and approachable.",
  };

  return weak.map((item) => ({
    label: item.label,
    suggestion: suggestionMap[item.label] || "Keep practicing this area with mock sessions.",
  }));
};

const ProgressBar = ({ value }) => {
  return (
    <div className="va-progress-track">
      <div
        className="va-progress-fill"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
};

const PerformanceReport = ({ metrics, overallScore, summary, onRestart }) => {
  const isGreatPerformance = overallScore >= 75;
  const suggestions = getSuggestions(metrics);
  const circumference = 314;
  const offset = circumference - (circumference * overallScore) / 100;
  const reportRef = useRef(null);

  const handleDownloadReport = async () => {
    if (!reportRef.current) return;

    const now = new Date();
    const safeDate = now.toISOString().split("T")[0];

    const { default: html2pdf } = await import("html2pdf.js");
    const options = {
      margin: 10,
      filename: `interview-report-${safeDate}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    await html2pdf().set(options).from(reportRef.current).save();
  };

  return (
    <div className="va-report-page">
      <div className="va-report-wrap" ref={reportRef}>
        <div className="va-report-header">
          <h1>Interview Performance Report</h1>
          <p>Detailed analysis of your mock interview</p>
        </div>

        <div className="va-card va-overall-card">
          <div className="va-overall-circle">
            <svg viewBox="0 0 120 120" className="va-overall-svg">
              <circle cx="60" cy="60" r="50" className="va-circle-bg" />
              <circle
                cx="60"
                cy="60"
                r="50"
                className="va-circle-value"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ 
                  animation: 'fillCircle 1.5s ease-out forwards'
                }}
              />
            </svg>
            <span className="va-overall-score">{overallScore}%</span>
          </div>
          <p className="va-report-summary">{summary}</p>
        </div>

        {isGreatPerformance ? (
          <div className="va-card va-success-card">
            <div className="va-celebration-icon">🎉</div>
            <h3>Congratulations! You're Ready for the Real Interview!</h3>
            <p>
              Outstanding performance! Your communication skills, confidence, and clarity are excellent. 
              You've demonstrated strong interview readiness across all key metrics. Keep up this momentum 
              and you'll excel in your actual interviews!
            </p>
            <div className="va-success-badges">
              <span className="va-badge">✓ Strong Communication</span>
              <span className="va-badge">✓ Confident Delivery</span>
              <span className="va-badge">✓ Professional Tone</span>
            </div>
          </div>
        ) : (
          <div className="va-card va-suggestion-card">
            <h3>💡 Areas for Improvement</h3>
            <p className="va-improvement-intro">
              Great effort! Here are specific suggestions to help you improve and become interview-ready:
            </p>
            {suggestions.length > 0 ? (
              <div className="va-suggestion-list">
                {suggestions.map((item) => (
                  <div key={item.label} className="va-suggestion-item">
                    <div className="va-suggestion-header">
                      <strong>{item.label}</strong>
                      <span className="va-needs-work">Needs Work</span>
                    </div>
                    <p>{item.suggestion}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>Keep practicing to reach excellence! Focus on consistency across all metrics.</p>
            )}
            <div className="va-practice-tip">
              <strong>💪 Practice Tip:</strong> Record yourself answering common interview questions 
              and review your responses. Focus on the areas highlighted above.
            </div>
          </div>
        )}

        <div className="va-metrics-section">
          <h2 className="va-section-title">Detailed Performance Analysis</h2>
          <div className="va-metric-list">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className="va-card va-metric-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="va-metric-head">
                  <span>{metric.label}</span>
                  <span className={getScoreColor(metric.score)}>{metric.score}%</span>
                </div>
                <ProgressBar value={metric.score} />
                <p className="va-metric-feedback">{metric.feedback}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="va-report-actions">
          <button type="button" className="va-btn va-btn-muted" onClick={handleDownloadReport}>
            Download Report
          </button>
          <button type="button" className="va-btn va-btn-primary" onClick={onRestart}>
            Restart Interview
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceReport;
