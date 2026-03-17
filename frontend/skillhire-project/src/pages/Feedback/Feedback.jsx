import { useState } from "react";
import { Star, CheckCircle } from "lucide-react";
import Lottie from "lottie-react";
import checkAnimationData from "../../assets/check.json";
import "./Feedback.css";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";

const Feedback = ({ user, onLogout }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!rating) {
      setError("Please select a rating.");
      return;
    }
    if (trimmed.length < 10) {
      setError("Comment must be at least 10 characters.");
      return;
    }

    setError("");

    fetch("http://127.0.0.1:8000/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: user?.username || "Anonymous",
        email: user?.email || "",
        message: `Feedback (Rating: ${rating}/5)\n${trimmed}`
      })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSubmitted(true);
          setRating(0);
          setHover(0);
          setComment("");
        } else {
          setError(data.error || "Failed to send feedback.");
        }
      })
      .catch(() => setError("Error sending feedback. Please try again."));
  };

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar user={user} username={user?.username || "User"} onLogout={onLogout} />
        <div className="dashboard-body">
          <div className="feedback-page">
            <div className="feedback-card">
              <h2>Give Feedback</h2>
              <p>Rate your experience and share your thoughts.</p>

              {!submitted ? (
                <form onSubmit={handleSubmit}>
                  <div className="stars-row" aria-label="Rating">
                    {Array.from({ length: 5 }).map((_, index) => {
                      const value = index + 1;
                      const isActive = (hover || rating) >= value;
                      return (
                        <button
                          key={value}
                          type="button"
                          className={`star-btn ${isActive ? "active" : ""}`}
                          onMouseEnter={() => setHover(value)}
                          onMouseLeave={() => setHover(0)}
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                        >
                          <Star
                            size={28}
                            fill={isActive ? "#facc15" : "none"}
                            stroke={isActive ? "#facc15" : "#94a3b8"}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    placeholder="Write your comments here..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={5}
                  />
                  <div className="comment-hint">Minimum 10 characters.</div>
                  {error && <div className="feedback-error">{error}</div>}

                  <button
                    type="submit"
                    className="submit-feedback"
                    disabled={!rating || comment.trim().length < 10}
                  >
                    Submit Feedback
                  </button>
                </form>
              ) : (
                <div className="feedback-success-only">
                  <p>Thanks! Your feedback has been submitted.</p>
                  {checkAnimationData ? (
                    <div className="success-lottie" aria-hidden="true">
                      <Lottie animationData={checkAnimationData} loop={false} />
                    </div>
                  ) : (
                    <div className="success-icon" aria-hidden="true">
                      <CheckCircle size={24} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Feedback;
