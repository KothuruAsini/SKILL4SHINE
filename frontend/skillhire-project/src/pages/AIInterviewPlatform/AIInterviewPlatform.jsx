import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import FaceRecognition from "../../components/FaceRecognition";
import VoiceAssistant from "../../components/VoiceAssistant";
import ProctoringAlert from "../../components/ProctoringAlert";
import "./AIInterviewPlatform.css";

const AIInterviewPlatform = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("face-verification");
  const [faceVerified, setFaceVerified] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [scores, setScores] = useState({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [proctoringAlerts, setProctoringAlerts] = useState([]);
  const [violations, setViolations] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [audioStream, setAudioStream] = useState(null);
  const [interviewId, setInterviewId] = useState(null);
  const [evaluationResults, setEvaluationResults] = useState(null);

  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const speechSynthesisRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const questionTimerRef = useRef(null);

  // Initialize interview questions
  const interviewQuestions = [
    {
      id: 1,
      text: "Tell me about yourself and your background in software development.",
      keyConcepts: ["experience", "background", "skills", "projects"],
      expectedLength: 200
    },
    {
      id: 2,
      text: "Explain the difference between REST and GraphQL APIs.",
      keyConcepts: ["rest", "graphql", "api", "architecture"],
      expectedLength: 150
    },
    {
      id: 3,
      text: "Describe a challenging technical problem you solved and your approach.",
      keyConcepts: ["problem-solving", "approach", "solution", "learning"],
      expectedLength: 250
    },
    {
      id: 4,
      text: "How do you handle errors and exceptions in your code?",
      keyConcepts: ["error-handling", "exceptions", "robustness", "debugging"],
      expectedLength: 180
    },
    {
      id: 5,
      text: "What are your strengths and weaknesses as a developer?",
      keyConcepts: ["strengths", "weaknesses", "self-awareness", "growth"],
      expectedLength: 200
    }
  ];

  // Face verification handler
  const handleFaceVerification = useCallback((verified, embedding) => {
    if (verified) {
      setFaceVerified(true);
      setCurrentStep("interview-setup");
    } else {
      alert("Face verification failed. Please ensure you are clearly visible and try again.");
    }
  }, []);

  // Start interview session
  const startInterview = async () => {
    try {
      const response = await fetch("http://localhost:8000/auth/api/interview/start/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user?.username,
          interview_type: "ai-powered",
          duration_minutes: 10
        })
      });

      if (response.ok) {
        const data = await response.json();
        setInterviewId(data.interview_id);
        setQuestions(interviewQuestions);
        setCurrentStep("interview-active");
        setInterviewStarted(true);

        // Start recording
        startRecording();

        // Start timer
        startTimer();

        // Enter fullscreen
        enterFullscreen();

        // Ask first question
        speakQuestion(interviewQuestions[0].text);
      }
    } catch (error) {
      console.error("Failed to start interview:", error);
    }
  };

  // Text-to-Speech for questions
  const speakQuestion = (text) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.lang = "en-US";

      utterance.onend = () => {
        // Start 10-second response window
        startResponseTimer();
      };

      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Start 10-second response timer
  const startResponseTimer = () => {
    let timeLeft = 10;
    questionTimerRef.current = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(questionTimerRef.current);
        handleNoResponse();
      }
    }, 1000);
  };

  // Handle no response within 10 seconds
  const handleNoResponse = () => {
    const currentQ = questions[currentQuestionIndex];
    setResponses(prev => ({
      ...prev,
      [currentQ.id]: { text: "", skipped: true, timestamp: Date.now() }
    }));

    // Voice alert
    speakAlert("Are you there? Please begin speaking to answer the question.");

    // Wait 5 seconds then move to next question
    setTimeout(() => {
      moveToNextQuestion();
    }, 5000);
  };

  // Voice alert
  const speakAlert = (text) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1.2; // Slightly higher pitch for alerts
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    }
  };

  // Speech-to-Text for responses
  const startSpeechRecognition = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript.trim()) {
          clearInterval(questionTimerRef.current);
          handleResponse(finalTranscript.trim());
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  // Handle candidate response
  const handleResponse = async (responseText) => {
    const currentQ = questions[currentQuestionIndex];

    // Stop speech recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    // Save response
    setResponses(prev => ({
      ...prev,
      [currentQ.id]: {
        text: responseText,
        timestamp: Date.now(),
        skipped: false
      }
    }));

    // Evaluate response
    const evaluation = await evaluateResponse(currentQ, responseText);
    setScores(prev => ({
      ...prev,
      [currentQ.id]: evaluation
    }));

    // Move to next question after brief pause
    setTimeout(() => {
      moveToNextQuestion();
    }, 2000);
  };

  // NLP Evaluation
  const evaluateResponse = async (question, response) => {
    try {
      const response_eval = await fetch("http://localhost:8000/auth/api/interview/evaluate/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.text,
          answer: response,
          key_concepts: question.keyConcepts
        })
      });

      if (response_eval.ok) {
        const data = await response_eval.json();
        return data.score;
      }
    } catch (error) {
      console.error("Evaluation failed:", error);
    }

    // Fallback evaluation
    return calculateFallbackScore(question, response);
  };

  // Fallback scoring
  const calculateFallbackScore = (question, response) => {
    if (!response || response.length < 20) return 0;

    let score = 0;
    const response_lower = response.toLowerCase();

    // Check for key concepts
    question.keyConcepts.forEach(concept => {
      if (response_lower.includes(concept)) score += 20;
    });

    // Length bonus
    if (response.length >= question.expectedLength) score += 20;

    // Relevance bonus (basic keyword matching)
    const relevantWords = ["i", "we", "the", "and", "to", "of", "in", "that", "it", "with"];
    const words = response_lower.split(" ");
    const relevantCount = words.filter(word => relevantWords.includes(word)).length;
    score += Math.min(20, relevantCount * 2);

    return Math.min(100, score);
  };

  // Move to next question
  const moveToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      const nextQuestion = questions[currentQuestionIndex + 1];
      setTimeout(() => {
        speakQuestion(nextQuestion.text);
      }, 1000);
    } else {
      // Interview complete
      endInterview();
    }
  };

  // Start recording (screen + camera + audio)
  const startRecording = async () => {
    try {
      // Screen recording
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: "screen" },
        audio: true
      });
      setScreenStream(screen);

      // Camera recording
      const camera = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setCameraStream(camera);

      // Combine streams
      const combinedStream = new MediaStream([
        ...screen.getVideoTracks(),
        ...camera.getAudioTracks()
      ]);
      setAudioStream(combinedStream);

      // Start MediaRecorder
      mediaRecorderRef.current = new MediaRecorder(combinedStream, {
        mimeType: "video/webm;codecs=vp9"
      });

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.start(1000); // Collect data every second

    } catch (error) {
      console.error("Recording failed:", error);
    }
  };

  // Proctoring alert handler
  const handleProctoringAlert = (alert) => {
    setProctoringAlerts(prev => [...prev, alert]);
    setViolations(prev => prev + 1);

    // Report to backend
    fetch("http://localhost:8000/auth/api/interview/proctoring/alert/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interview_id: interviewId,
        alert_type: alert.type,
        severity: alert.severity,
        timestamp: Date.now()
      })
    });

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setProctoringAlerts(prev => prev.filter(a => a.id !== alert.id));
    }, 5000);
  };

  // Enter fullscreen
  const enterFullscreen = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    }
  };

  // Start main timer
  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // End interview
  const endInterview = async () => {
    // Stop all recordings
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    // Stop streams
    [screenStream, cameraStream, audioStream].forEach(stream => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    });

    // Clear timers
    clearInterval(timerRef.current);
    clearInterval(questionTimerRef.current);

    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }

    // Generate report
    await generateReport();

    setCurrentStep("results");
  };

  // Generate evaluation report
  const generateReport = async () => {
    const totalQuestions = questions.length;
    const answeredQuestions = Object.values(responses).filter(r => !r.skipped).length;
    const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const averageScore = totalScore / totalQuestions;

    const report = {
      interviewId,
      totalQuestions,
      answeredQuestions,
      totalScore: Math.round(averageScore),
      completionRate: Math.round((answeredQuestions / totalQuestions) * 100),
      timeTaken: 600 - timeLeft,
      violations,
      questionScores: scores,
      responses,
      proctoringAlerts,
      strengths: analyzeStrengths(),
      weaknesses: analyzeWeaknesses(),
      recommendation: getRecommendation(averageScore, violations)
    };

    setEvaluationResults(report);

    // Save to backend
    try {
      await fetch("http://localhost:8000/auth/api/interview/save-results/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report)
      });
    } catch (error) {
      console.error("Failed to save results:", error);
    }
  };

  // Analysis helpers
  const analyzeStrengths = () => {
    const strengths = [];
    const avgScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / scores.length;

    if (avgScore >= 70) strengths.push("Strong technical communication");
    if (Object.values(responses).filter(r => r.text.length > 100).length >= 3) {
      strengths.push("Detailed explanations");
    }
    if (violations === 0) strengths.push("Good focus and attention");

    return strengths;
  };

  const analyzeWeaknesses = () => {
    const weaknesses = [];
    const avgScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / scores.length;

    if (avgScore < 60) weaknesses.push("Need to improve technical depth");
    if (Object.values(responses).filter(r => r.skipped).length > 0) {
      weaknesses.push("Response timing needs improvement");
    }
    if (violations > 2) weaknesses.push("Focus and concentration issues");

    return weaknesses;
  };

  const getRecommendation = (score, violations) => {
    if (score >= 80 && violations <= 1) return "Strong Hire";
    if (score >= 65 && violations <= 2) return "Hire";
    if (score >= 50) return "Lean Hire";
    return "No Hire";
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(questionTimerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  // Face verification step
  if (currentStep === "face-verification") {
    return (
      <div className="ai-interview-platform">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />
          <div className="face-verification-step">
            <h1>🔒 Identity Verification</h1>
            <p>Please position yourself clearly in front of the camera for face recognition.</p>
            <FaceRecognition onVerification={handleFaceVerification} />
            {!faceVerified && (
              <div className="verification-instructions">
                <h3>Instructions:</h3>
                <ul>
                  <li>Ensure good lighting</li>
                  <li>Remove glasses if they interfere</li>
                  <li>Look directly at the camera</li>
                  <li>Only one person should be visible</li>
                </ul>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Interview setup step
  if (currentStep === "interview-setup") {
    return (
      <div className="ai-interview-platform">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />
          <div className="interview-setup">
            <h1>🎯 AI Interview Ready</h1>
            <div className="setup-info">
              <div className="info-card">
                <h3>Interview Details</h3>
                <p><strong>Duration:</strong> 10 minutes</p>
                <p><strong>Questions:</strong> 5 technical questions</p>
                <p><strong>Format:</strong> Voice-based Q&A</p>
              </div>
              <div className="info-card">
                <h3>Requirements</h3>
                <p>✅ Face verified</p>
                <p>✅ Camera access</p>
                <p>✅ Microphone access</p>
                <p>✅ Screen sharing</p>
              </div>
            </div>
            <button onClick={startInterview} className="start-interview-btn">
              🚀 Start AI Interview
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Active interview step
  if (currentStep === "interview-active") {
    const currentQuestion = questions[currentQuestionIndex];
    const currentResponse = responses[currentQuestion?.id];

    return (
      <div className="ai-interview-platform interview-active">
        <div className="interview-header">
          <div className="timer">⏰ {formatTime(timeLeft)}</div>
          <div className="question-counter">
            Question {currentQuestionIndex + 1} of {questions.length}
          </div>
          <div className="violations-count">⚠️ Violations: {violations}</div>
        </div>

        <div className="interview-content">
          <div className="question-display">
            <h2>Question:</h2>
            <p className="question-text">{currentQuestion?.text}</p>
          </div>

          <div className="response-display">
            <h3>Your Response:</h3>
            <div className="response-text">
              {currentResponse?.text || (isRecording ? "🎤 Listening..." : "Waiting for response...")}
            </div>
            {currentResponse?.skipped && <div className="skipped-indicator">⏭️ Skipped</div>}
          </div>

          <div className="interview-controls">
            <button
              onClick={startSpeechRecognition}
              disabled={isRecording}
              className="record-btn"
            >
              {isRecording ? "🎤 Recording..." : "🎙️ Start Speaking"}
            </button>
          </div>
        </div>

        <div className="proctoring-section">
          <FaceRecognition onAlert={handleProctoringAlert} continuous={true} />
          {proctoringAlerts.map((alert, index) => (
            <ProctoringAlert key={index} alert={alert} />
          ))}
        </div>

        <VoiceAssistant
          isActive={interviewStarted}
          currentQuestion={currentQuestion}
          onResponse={handleResponse}
        />
      </div>
    );
  }

  // Results step
  if (currentStep === "results") {
    return (
      <div className="ai-interview-platform">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />
          <div className="interview-results">
            <h1>📊 Interview Results</h1>

            <div className="results-summary">
              <div className="score-display">
                <div className="score-circle">
                  <span className="score-number">{evaluationResults?.totalScore}%</span>
                  <span className="score-label">Overall Score</span>
                </div>
              </div>

              <div className="results-stats">
                <div className="stat-item">
                  <span className="stat-value">{evaluationResults?.answeredQuestions}/{evaluationResults?.totalQuestions}</span>
                  <span className="stat-label">Questions Answered</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{evaluationResults?.completionRate}%</span>
                  <span className="stat-label">Completion Rate</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{formatTime(evaluationResults?.timeTaken || 0)}</span>
                  <span className="stat-label">Time Taken</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{evaluationResults?.violations}</span>
                  <span className="stat-label">Violations</span>
                </div>
              </div>
            </div>

            <div className="detailed-results">
              <h2>Question-by-Question Analysis</h2>
              {questions.map((q, index) => (
                <div key={q.id} className="question-result">
                  <h3>Question {index + 1}</h3>
                  <p className="question-text">{q.text}</p>
                  <div className="response-analysis">
                    <div className="response-text">
                      {responses[q.id]?.text || "No response"}
                    </div>
                    <div className="score-breakdown">
                      <span className="score">Score: {scores[q.id] || 0}%</span>
                      {responses[q.id]?.skipped && <span className="skipped">Skipped</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="recommendations">
              <h2>AI Recommendations</h2>
              <div className="recommendation-card">
                <h3>Hiring Decision: {evaluationResults?.recommendation}</h3>
                <div className="strengths">
                  <h4>💪 Strengths</h4>
                  <ul>
                    {evaluationResults?.strengths?.map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                </div>
                <div className="weaknesses">
                  <h4>🎯 Areas for Improvement</h4>
                  <ul>
                    {evaluationResults?.weaknesses?.map((weakness, index) => (
                      <li key={index}>{weakness}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="results-actions">
              <button onClick={() => navigate("/student/interview-prep")} className="home-btn">
                Back to Dashboard
              </button>
              <button onClick={() => setCurrentStep("face-verification")} className="retry-btn">
                Take Another Interview
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default AIInterviewPlatform;
